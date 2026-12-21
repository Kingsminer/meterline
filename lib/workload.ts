import type { QualityRequirement, TaskType, WorkloadLine } from "./engine";
import { MODELS } from "./pricing";

/**
 * Client-side workload hygiene + example presets (Day 4).
 *
 * The strict schema in lib/intake.ts guards server inputs (LLM output,
 * share links). The browser form and localStorage are softer: a user can
 * type 150% or clear a field, and a saved line can reference a model that
 * was later removed from the pricing table (e.g. DeepSeek V2 Lite, removed
 * 2026-12-21). Sanitising here means the engine never sees NaN, negative
 * volumes, shares above 100%, or an unknown model id that would throw.
 */

export const FALLBACK_MODEL_ID = "claude-sonnet-4.5";
export const MAX_LINES = 10;

const TASK_TYPES: TaskType[] = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
];
const QUALITIES: QualityRequirement[] = ["frontier", "good", "cheapest"];
const MODEL_IDS = new Set(MODELS.map((m) => m.id));

/** Finite number clamped to [min, max]; non-finite input becomes min. */
export function clampNumber(value: unknown, min: number, max: number): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

/** A 0..100 percentage typed in the form, as a 0..1 share. */
export function percentToShare(percent: unknown): number {
  return clampNumber(percent, 0, 100) / 100;
}

export function sanitizeLine(raw: unknown): WorkloadLine {
  const r = (typeof raw === "object" && raw !== null ? raw : {}) as Record<
    string,
    unknown
  >;
  return {
    modelId:
      typeof r.modelId === "string" && MODEL_IDS.has(r.modelId)
        ? r.modelId
        : FALLBACK_MODEL_ID,
    requestsPerMonth: Math.round(clampNumber(r.requestsPerMonth, 0, 1_000_000_000)),
    avgInputTokens: Math.round(clampNumber(r.avgInputTokens, 0, 2_000_000)),
    avgOutputTokens: Math.round(clampNumber(r.avgOutputTokens, 0, 2_000_000)),
    taskType: TASK_TYPES.includes(r.taskType as TaskType)
      ? (r.taskType as TaskType)
      : "chat",
    quality: QUALITIES.includes(r.quality as QualityRequirement)
      ? (r.quality as QualityRequirement)
      : "good",
    repeatedPrefixShare: clampNumber(r.repeatedPrefixShare, 0, 1),
    batchableShare: clampNumber(r.batchableShare, 0, 1),
  };
}

/** Sanitise a parsed localStorage value; always returns 1..MAX_LINES lines. */
export function sanitizeLines(raw: unknown, fallback: WorkloadLine): WorkloadLine[] {
  if (!Array.isArray(raw) || raw.length === 0) return [{ ...fallback }];
  return raw.slice(0, MAX_LINES).map(sanitizeLine);
}

export interface WorkloadPreset {
  id: string;
  label: string;
  description: string;
  lines: WorkloadLine[];
}

/** One-click examples so a first-time visitor sees a real report instantly. */
export const PRESETS: WorkloadPreset[] = [
  {
    id: "support-chatbot",
    label: "Support chatbot",
    description: "High-volume chat on a frontier model, mostly the same system prompt.",
    lines: [
      {
        modelId: "gpt-4o",
        requestsPerMonth: 300_000,
        avgInputTokens: 2500,
        avgOutputTokens: 400,
        taskType: "chat",
        quality: "good",
        repeatedPrefixShare: 0.7,
        batchableShare: 0,
      },
    ],
  },
  {
    id: "document-pipeline",
    label: "Document pipeline",
    description: "Nightly summarisation + classification that can wait for batch pricing.",
    lines: [
      {
        modelId: "claude-sonnet-4.5",
        requestsPerMonth: 60_000,
        avgInputTokens: 8000,
        avgOutputTokens: 800,
        taskType: "summarisation",
        quality: "good",
        repeatedPrefixShare: 0.2,
        batchableShare: 0.9,
      },
      {
        modelId: "gpt-4o",
        requestsPerMonth: 200_000,
        avgInputTokens: 1200,
        avgOutputTokens: 60,
        taskType: "classification",
        quality: "cheapest",
        repeatedPrefixShare: 0.4,
        batchableShare: 0.8,
      },
    ],
  },
  {
    id: "code-assistant",
    label: "Code assistant",
    description: "Frontier quality must stay; savings have to come from pricing levers.",
    lines: [
      {
        modelId: "claude-opus-4.1",
        requestsPerMonth: 40_000,
        avgInputTokens: 6000,
        avgOutputTokens: 1500,
        taskType: "code",
        quality: "frontier",
        repeatedPrefixShare: 0.5,
        batchableShare: 0,
      },
    ],
  },
];
