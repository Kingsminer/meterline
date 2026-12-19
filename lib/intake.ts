import { MODELS } from "./pricing";
import type { QualityRequirement, TaskType, WorkloadLine } from "./engine";

/**
 * Plain-English intake: the LLM only EXTRACTS structured workload lines.
 * Everything it returns is validated here before it can reach the cost
 * engine, and all money math stays in lib/engine.ts (deterministic code).
 * See PROMPTS.md for the prompt text and rationale.
 */

export interface IntakeLine extends WorkloadLine {
  /** Field names the model guessed rather than read from the user's text. */
  inferredFields: string[];
}

export type IntakeResult =
  | { ok: true; lines: IntakeLine[] }
  | { ok: false; errors: string[] };

export const INTAKE_MAX_INPUT_CHARS = 4000;
export const INTAKE_MIN_INPUT_CHARS = 10;
export const INTAKE_MAX_LINES = 10;

const TASK_TYPES: TaskType[] = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
];
const QUALITIES: QualityRequirement[] = ["frontier", "good", "cheapest"];
const LINE_FIELDS = [
  "modelId",
  "requestsPerMonth",
  "avgInputTokens",
  "avgOutputTokens",
  "taskType",
  "quality",
  "repeatedPrefixShare",
  "batchableShare",
] as const;

const MODEL_IDS = new Set(MODELS.map((m) => m.id));

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

function boundedNumber(
  value: unknown,
  min: number,
  max: number,
): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  if (value < min || value > max) return null;
  return value;
}

function validateLine(raw: unknown, index: number, errors: string[]): IntakeLine | null {
  const where = `lines[${index}]`;
  if (!isRecord(raw)) {
    errors.push(`${where}: not an object`);
    return null;
  }

  const modelId = raw.modelId;
  if (typeof modelId !== "string" || !MODEL_IDS.has(modelId)) {
    errors.push(`${where}.modelId: unknown model "${String(modelId)}"`);
    return null;
  }

  const requestsPerMonth = boundedNumber(raw.requestsPerMonth, 1, 1_000_000_000);
  const avgInputTokens = boundedNumber(raw.avgInputTokens, 1, 2_000_000);
  const avgOutputTokens = boundedNumber(raw.avgOutputTokens, 1, 2_000_000);
  const repeatedPrefixShare = boundedNumber(raw.repeatedPrefixShare, 0, 1);
  const batchableShare = boundedNumber(raw.batchableShare, 0, 1);
  if (requestsPerMonth === null) errors.push(`${where}.requestsPerMonth: out of range`);
  if (avgInputTokens === null) errors.push(`${where}.avgInputTokens: out of range`);
  if (avgOutputTokens === null) errors.push(`${where}.avgOutputTokens: out of range`);
  if (repeatedPrefixShare === null) errors.push(`${where}.repeatedPrefixShare: must be 0..1`);
  if (batchableShare === null) errors.push(`${where}.batchableShare: must be 0..1`);

  const taskType = raw.taskType;
  if (typeof taskType !== "string" || !TASK_TYPES.includes(taskType as TaskType)) {
    errors.push(`${where}.taskType: unknown task type "${String(taskType)}"`);
  }
  const quality = raw.quality;
  if (typeof quality !== "string" || !QUALITIES.includes(quality as QualityRequirement)) {
    errors.push(`${where}.quality: unknown quality "${String(quality)}"`);
  }

  let inferredFields: string[] = [];
  if (raw.inferredFields !== undefined) {
    if (
      !Array.isArray(raw.inferredFields) ||
      raw.inferredFields.some(
        (f) => typeof f !== "string" || !(LINE_FIELDS as readonly string[]).includes(f),
      )
    ) {
      errors.push(`${where}.inferredFields: must list known field names`);
    } else {
      inferredFields = [...new Set(raw.inferredFields as string[])];
    }
  }

  if (
    requestsPerMonth === null ||
    avgInputTokens === null ||
    avgOutputTokens === null ||
    repeatedPrefixShare === null ||
    batchableShare === null ||
    typeof taskType !== "string" ||
    !TASK_TYPES.includes(taskType as TaskType) ||
    typeof quality !== "string" ||
    !QUALITIES.includes(quality as QualityRequirement)
  ) {
    return null;
  }

  return {
    modelId,
    requestsPerMonth: Math.round(requestsPerMonth),
    avgInputTokens: Math.round(avgInputTokens),
    avgOutputTokens: Math.round(avgOutputTokens),
    taskType: taskType as TaskType,
    quality: quality as QualityRequirement,
    repeatedPrefixShare,
    batchableShare,
    inferredFields,
  };
}

/**
 * Validate an untrusted LLM payload. Any single invalid line rejects the
 * whole payload: partial money math on half-guessed input is worse than
 * falling back to the manual form.
 */
export function validateIntakePayload(payload: unknown): IntakeResult {
  if (!isRecord(payload) || !Array.isArray(payload.lines)) {
    return { ok: false, errors: ["payload: expected an object with a lines array"] };
  }
  if (payload.lines.length === 0 || payload.lines.length > INTAKE_MAX_LINES) {
    return {
      ok: false,
      errors: [`lines: expected 1..${INTAKE_MAX_LINES} lines, got ${payload.lines.length}`],
    };
  }
  const errors: string[] = [];
  const lines = payload.lines.map((raw, i) => validateLine(raw, i, errors));
  if (errors.length > 0 || lines.some((l) => l === null)) {
    return { ok: false, errors: errors.length ? errors : ["lines: invalid"] };
  }
  return { ok: true, lines: lines as IntakeLine[] };
}

/** Parse raw LLM text (tolerating markdown fences) and validate it. */
export function parseIntakeResponse(text: string): IntakeResult {
  const stripped = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  let parsed: unknown;
  try {
    parsed = JSON.parse(stripped);
  } catch {
    return { ok: false, errors: ["response: not valid JSON"] };
  }
  return validateIntakePayload(parsed);
}

export function buildIntakePrompt(userText: string): { system: string; user: string } {
  const catalogue = MODELS.map((m) => `${m.id} (${m.provider} ${m.name})`).join(", ");
  const system = [
    "You extract structured LLM workload data from a user's plain-English description.",
    "Reply with JSON only, no markdown, in exactly this shape:",
    '{"lines":[{"modelId":string,"requestsPerMonth":number,"avgInputTokens":number,',
    '"avgOutputTokens":number,"taskType":"chat|classification|summarisation|code|rag|agentic",',
    '"quality":"frontier|good|cheapest","repeatedPrefixShare":number 0..1,',
    '"batchableShare":number 0..1,"inferredFields":[field names you guessed]}]}',
    `modelId must be one of: ${catalogue}.`,
    "Rules: one line per distinct workload the user describes (max 10).",
    "Convert daily/weekly volumes to requestsPerMonth (daily x30, weekly x4.33).",
    "If the user gives total monthly tokens instead of per-request tokens, divide by requests.",
    "repeatedPrefixShare is the share of input that is the same system prompt / context every call.",
    "batchableShare is the share that could wait up to 24 hours.",
    "When a value is not stated, use a conservative typical value and list that field in inferredFields.",
    "quality: frontier only if the user says quality must not drop; cheapest only if they say cost matters most; otherwise good.",
    "Never invent a workload the user did not describe. Never output prices or savings.",
  ].join("\n");
  return { system, user: userText };
}
