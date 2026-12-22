/**
 * Published list prices, USD per 1M tokens. Sources + dates: PRICING_SOURCES.md
 * Prices first checked 2026-12-18; Mistral + DeepSeek re-verified 2026-12-21,
 * OpenAI/Anthropic/Google re-verified 2026-12-22 (see that file for
 * per-provider URLs and uncertainty notes). cacheRead/cacheWrite are null where
 * the provider does not publish prompt-cache pricing for that model.
 * batchDiscount is the fraction saved on batch API pricing (0.5 = 50% off).
 * tier: 3 = frontier, 2 = strong mid-tier, 1 = small/cheap. See MODEL_TIERS.md.
 */
export type QualityTier = 1 | 2 | 3;

export interface ModelPrice {
  id: string;
  provider: string;
  name: string;
  tier: QualityTier;
  inputPer1M: number;
  outputPer1M: number;
  cacheReadPer1M: number | null;
  cacheWritePer1M: number | null;
  batchDiscount: number;
}

export const MODELS: ModelPrice[] = [
  // OpenAI — https://openai.com/api/pricing/
  { id: "gpt-4o", provider: "OpenAI", name: "GPT-4o", tier: 3, inputPer1M: 2.5, outputPer1M: 10, cacheReadPer1M: 1.25, cacheWritePer1M: null, batchDiscount: 0.5 },
  { id: "gpt-4o-mini", provider: "OpenAI", name: "GPT-4o mini", tier: 2, inputPer1M: 0.15, outputPer1M: 0.6, cacheReadPer1M: 0.075, cacheWritePer1M: null, batchDiscount: 0.5 },
  { id: "gpt-4.1-nano", provider: "OpenAI", name: "GPT-4.1 nano", tier: 1, inputPer1M: 0.1, outputPer1M: 0.4, cacheReadPer1M: 0.025, cacheWritePer1M: null, batchDiscount: 0.5 },

  // Anthropic — https://www.anthropic.com/pricing (re-verified 2026-12-22).
  // Opus 4.1 / Sonnet 4.5 are retired on the Claude API; ids kept stable so
  // saved workloads/share links keep working, names/prices are current.
  // Haiku 5.5 price below is for prompts up to 100k tokens (over that:
  // $0.50/$2.50 for the whole request — see PRICING_SOURCES.md).
  { id: "claude-opus-4.1", provider: "Anthropic", name: "Claude Opus 5.5", tier: 3, inputPer1M: 4, outputPer1M: 20, cacheReadPer1M: 0.2, cacheWritePer1M: 5, batchDiscount: 0.5 },
  { id: "claude-sonnet-4.5", provider: "Anthropic", name: "Claude Sonnet 5.5", tier: 3, inputPer1M: 2, outputPer1M: 10, cacheReadPer1M: 0.1, cacheWritePer1M: 2.5, batchDiscount: 0.5 },
  { id: "claude-haiku-4.5", provider: "Anthropic", name: "Claude Haiku 5.5", tier: 2, inputPer1M: 0.1, outputPer1M: 0.5, cacheReadPer1M: 0.01, cacheWritePer1M: 0.125, batchDiscount: 0.5 },

  // Google Gemini — https://ai.google.dev/gemini-api/docs/pricing
  // (re-verified 2026-12-22). From 2026-12-01, gemini-2.5-pro calls are
  // served by Gemini 3.8 Flash and gemini-2.5-flash by Gemini 3.5
  // Flash-Lite, billed at the new models' rates; ids kept stable, names
  // and prices are what is actually billed. 3.8 Flash introductory price
  // doubles 2027-01-01 ($1.50/$7.50) — flagged in PRICING_SOURCES.md.
  // Cache/batch for 3.8 Flash were not confirmed, so null/0 (conservative:
  // never claim a saving we cannot source).
  { id: "gemini-2.5-pro", provider: "Google", name: "Gemini 3.8 Flash", tier: 3, inputPer1M: 0.75, outputPer1M: 3.75, cacheReadPer1M: null, cacheWritePer1M: null, batchDiscount: 0 },
  { id: "gemini-2.5-flash", provider: "Google", name: "Gemini 3.5 Flash-Lite", tier: 2, inputPer1M: 0.3, outputPer1M: 2.5, cacheReadPer1M: 0.03, cacheWritePer1M: null, batchDiscount: 0.5 },
  { id: "gemini-2.5-flash-lite", provider: "Google", name: "Gemini 2.5 Flash-Lite", tier: 1, inputPer1M: 0.1, outputPer1M: 0.4, cacheReadPer1M: 0.01, cacheWritePer1M: null, batchDiscount: 0.5 },

  // Mistral — https://docs.mistral.ai/inference/pricing (re-verified 2026-12-21).
  // Ids kept stable from Day 1 so saved workloads/share links keep working;
  // display names + prices are the current line-up. Batch = 50% off
  // (official pricing FAQ). Small 4 publishes no cached-input price ("-").
  { id: "mistral-large", provider: "Mistral", name: "Mistral Large 4", tier: 2, inputPer1M: 0.7, outputPer1M: 2.1, cacheReadPer1M: 0.07, cacheWritePer1M: null, batchDiscount: 0.5 },
  { id: "mistral-medium", provider: "Mistral", name: "Magistral Medium", tier: 2, inputPer1M: 2, outputPer1M: 5, cacheReadPer1M: null, cacheWritePer1M: null, batchDiscount: 0.5 },
  { id: "mistral-small", provider: "Mistral", name: "Mistral Small 4", tier: 1, inputPer1M: 0.15, outputPer1M: 0.6, cacheReadPer1M: null, cacheWritePer1M: null, batchDiscount: 0.5 },

  // DeepSeek — https://api-docs.deepseek.com/quick_start/pricing
  // (re-verified 2026-12-21). The current API sells two models with
  // peak/off-peak pricing (off-peak = half); PEAK prices are used here so
  // savings are never overstated. Legacy R1/V3/V2 Lite are retired from
  // the official page, so V2 Lite was removed (17 models total) and the
  // two surviving ids now carry the current names. No batch discount is
  // published; off-peak hours are the discount, not modelled as batch.
  { id: "deepseek-r1", provider: "DeepSeek", name: "DeepSeek V4 Pro", tier: 3, inputPer1M: 1.32, outputPer1M: 3.96, cacheReadPer1M: 0.044, cacheWritePer1M: null, batchDiscount: 0 },
  { id: "deepseek-v3", provider: "DeepSeek", name: "DeepSeek V4.1 Flash", tier: 2, inputPer1M: 0.3, outputPer1M: 1.2, cacheReadPer1M: 0.006, cacheWritePer1M: null, batchDiscount: 0 },

  // Open-weight hosted: Llama on Groq — https://groq.com/pricing
  { id: "llama-3.3-70b-groq", provider: "Groq (open-weight)", name: "Llama 3.3 70B", tier: 2, inputPer1M: 0.59, outputPer1M: 0.79, cacheReadPer1M: null, cacheWritePer1M: null, batchDiscount: 0.5 },
  { id: "llama-4-scout-groq", provider: "Groq (open-weight)", name: "Llama 4 Scout", tier: 2, inputPer1M: 0.11, outputPer1M: 0.34, cacheReadPer1M: null, cacheWritePer1M: null, batchDiscount: 0.5 },
  { id: "llama-3.1-8b-groq", provider: "Groq (open-weight)", name: "Llama 3.1 8B", tier: 1, inputPer1M: 0.05, outputPer1M: 0.08, cacheReadPer1M: null, cacheWritePer1M: null, batchDiscount: 0.5 },
];

export function getModel(id: string): ModelPrice {
  const m = MODELS.find((x) => x.id === id);
  if (!m) throw new Error(`Unknown model id: ${id}`);
  return m;
}

/** Blended cost of one request at given token counts, USD. */
export function requestCost(m: ModelPrice, inputTokens: number, outputTokens: number): number {
  return (inputTokens * m.inputPer1M + outputTokens * m.outputPer1M) / 1_000_000;
}
