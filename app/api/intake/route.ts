import { NextResponse } from "next/server";
import {
  INTAKE_MAX_INPUT_CHARS,
  INTAKE_MIN_INPUT_CHARS,
  buildIntakePrompt,
  parseIntakeResponse,
} from "@/lib/intake";
import { IntakeGuard, estimateIntakeCostUsd } from "@/lib/intake-guard";

/**
 * POST /api/intake — plain-English workload description in, validated
 * workload lines out. The LLM only extracts structure; pricing/savings are
 * computed by the deterministic engine in the browser. Every failure path
 * returns { fallback: true } so the UI keeps the manual form usable —
 * the tool works fully with AI off.
 *
 * Server-side only: LLM_API_KEY never reaches the client bundle.
 * Provider is any OpenAI-compatible chat-completions endpoint:
 *   LLM_API_KEY   (required to enable intake)
 *   LLM_BASE_URL  (default https://api.openai.com/v1)
 *   LLM_MODEL     (default gpt-4o-mini)
 *   LLM_DAILY_SPEND_CAP_USD (default 5, hard cap, see lib/intake-guard.ts)
 *   LLM_INPUT_PER_1M / LLM_OUTPUT_PER_1M (intake model prices for the cap
 *     estimate; defaults match gpt-4o-mini list prices)
 */

const MAX_OUTPUT_TOKENS = 1200;
const TIMEOUT_MS = 20_000;

const guard = new IntakeGuard(
  Number(process.env.LLM_DAILY_SPEND_CAP_USD ?? "5") || 5,
);

function fallback(status: number, error: string, extra: object = {}) {
  return NextResponse.json({ fallback: true, error, ...extra }, { status });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fallback(400, "Request body must be JSON.");
  }

  const text =
    typeof body === "object" && body !== null && "text" in body
      ? (body as { text: unknown }).text
      : undefined;
  if (typeof text !== "string" || text.trim().length < INTAKE_MIN_INPUT_CHARS) {
    return fallback(
      400,
      `Describe your workload in at least ${INTAKE_MIN_INPUT_CHARS} characters, or use the manual form below.`,
    );
  }
  if (text.length > INTAKE_MAX_INPUT_CHARS) {
    return fallback(
      400,
      `That description is too long (max ${INTAKE_MAX_INPUT_CHARS} characters). Shorten it or use the manual form.`,
    );
  }

  const apiKey = process.env.LLM_API_KEY;
  if (!apiKey) {
    return fallback(
      503,
      "AI intake is not configured on this deployment yet. The manual form below does the same maths.",
    );
  }

  const prompt = buildIntakePrompt(text.trim());
  const estimatedCost = estimateIntakeCostUsd(
    text.length,
    prompt.system.length,
    MAX_OUTPUT_TOKENS,
    Number(process.env.LLM_INPUT_PER_1M ?? "0.15") || 0.15,
    Number(process.env.LLM_OUTPUT_PER_1M ?? "0.6") || 0.6,
  );

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const decision = guard.tryReserve(ip, estimatedCost);
  if (!decision.allowed && decision.reason === "rate_limited") {
    return fallback(429, "Too many AI intake requests from your connection. Wait a few minutes or use the manual form.", {
      retryAfterSeconds: decision.retryAfterSeconds,
    });
  }
  if (!decision.allowed) {
    return fallback(
      503,
      "Today's AI intake budget is used up, so intake is paused until tomorrow. The manual form below still works.",
    );
  }

  const baseUrl = (process.env.LLM_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.LLM_MODEL ?? "gpt-4o-mini";

  let content: string;
  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0,
        max_tokens: MAX_OUTPUT_TOKENS,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: prompt.system },
          { role: "user", content: prompt.user },
        ],
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      return fallback(502, "The AI service could not process that. Please use the manual form below.");
    }
    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    content = data.choices?.[0]?.message?.content ?? "";
  } catch {
    return fallback(502, "The AI service timed out or is unreachable. Please use the manual form below.");
  }

  const parsed = parseIntakeResponse(content);
  if (!parsed.ok) {
    // Never show raw model output or validation internals to visitors.
    return fallback(
      502,
      "We could not turn that description into workload lines reliably. Try adding model, volume and token counts, or use the manual form.",
    );
  }

  return NextResponse.json({ lines: parsed.lines });
}
