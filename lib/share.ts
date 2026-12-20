import type { WorkloadLine } from "./engine";
import { validateIntakePayload } from "./intake";

/**
 * Shareable report links without a database: the workload lines themselves
 * are encoded into the URL (/r/<code>), versioned and validated with the
 * same strict schema as LLM intake before they reach the cost engine.
 * Trade-off (stated in ARCHITECTURE.md): links are self-contained and work
 * on any static deploy, but anyone with the link can see the workload, and
 * old links keep old inputs. No server storage, nothing to leak or expire.
 */

export const SHARE_VERSION = "v1";
export const SHARE_MAX_CODE_CHARS = 4000;

type Tuple = [
  string, // modelId
  number, // requestsPerMonth
  number, // avgInputTokens
  number, // avgOutputTokens
  string, // taskType
  string, // quality
  number, // repeatedPrefixShare
  number, // batchableShare
];

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(code: string): string | null {
  try {
    const padded = code.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

export function encodeShareCode(lines: WorkloadLine[]): string {
  const tuples: Tuple[] = lines.map((l) => [
    l.modelId,
    Math.round(l.requestsPerMonth),
    Math.round(l.avgInputTokens),
    Math.round(l.avgOutputTokens),
    l.taskType,
    l.quality,
    l.repeatedPrefixShare,
    l.batchableShare,
  ]);
  return `${SHARE_VERSION}.${toBase64Url(JSON.stringify(tuples))}`;
}

export type ShareDecodeResult =
  | { ok: true; lines: WorkloadLine[] }
  | { ok: false; error: string };

export function decodeShareCode(code: string): ShareDecodeResult {
  if (!code || code.length > SHARE_MAX_CODE_CHARS) {
    return { ok: false, error: "This report link is missing or too long." };
  }
  const dot = code.indexOf(".");
  if (dot < 0 || code.slice(0, dot) !== SHARE_VERSION) {
    return { ok: false, error: "This report link version is not supported." };
  }
  const json = fromBase64Url(code.slice(dot + 1));
  if (json === null) return { ok: false, error: "This report link is corrupted." };

  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return { ok: false, error: "This report link is corrupted." };
  }
  if (!Array.isArray(parsed)) {
    return { ok: false, error: "This report link is corrupted." };
  }
  const lines = parsed.map((t) => {
    if (!Array.isArray(t) || t.length !== 8) return null;
    return {
      modelId: t[0],
      requestsPerMonth: t[1],
      avgInputTokens: t[2],
      avgOutputTokens: t[3],
      taskType: t[4],
      quality: t[5],
      repeatedPrefixShare: t[6],
      batchableShare: t[7],
    };
  });
  if (lines.some((l) => l === null)) {
    return { ok: false, error: "This report link is corrupted." };
  }
  // Same strict schema as intake: unknown models, bad enums and
  // out-of-range numbers reject the whole link, never a partial report.
  const validated = validateIntakePayload({ lines });
  if (!validated.ok) {
    return { ok: false, error: "This report link contains invalid workload data." };
  }
  return {
    ok: true,
    lines: validated.lines.map((l) => ({
      modelId: l.modelId,
      requestsPerMonth: l.requestsPerMonth,
      avgInputTokens: l.avgInputTokens,
      avgOutputTokens: l.avgOutputTokens,
      taskType: l.taskType,
      quality: l.quality,
      repeatedPrefixShare: l.repeatedPrefixShare,
      batchableShare: l.batchableShare,
    })),
  };
}
