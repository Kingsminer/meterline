import { MODELS, getModel, requestCost, type ModelPrice, type QualityTier } from "./pricing";

export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type QualityRequirement = "frontier" | "good" | "cheapest";

export interface WorkloadLine {
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  quality: QualityRequirement;
  /** Share (0..1) of input tokens that are a repeated prefix (cacheable). */
  repeatedPrefixShare: number;
  /** Share (0..1) of requests that can wait up to 24h (batchable). */
  batchableShare: number;
}

export interface LeverSaving {
  lever: "downgrade" | "caching" | "batch" | "routing" | "committed";
  savingUsd: number;
}

export interface LineResult {
  line: WorkloadLine;
  currentModel: ModelPrice;
  recommendedModel: ModelPrice;
  currentMonthlyUsd: number;
  optimisedMonthlyUsd: number;
  levers: LeverSaving[];
  reason: string;
  /** Cheapest 3 models meeting the quality bar for this line, by monthly cost. */
  topAlternatives: { model: ModelPrice; monthlyUsd: number }[];
}

export interface Report {
  lines: LineResult[];
  currentMonthlyUsd: number;
  optimisedMonthlyUsd: number;
  monthlySavingUsd: number;
  annualSavingUsd: number;
  leverTotals: LeverSaving[];
}

/**
 * Minimum model tier for a line. The user's quality requirement sets the bar;
 * hard tasks (code, agentic) never drop below tier 2 unless the user explicitly
 * asked for cheapest-that-works. See MODEL_TIERS.md for placement evidence.
 */
export function requiredTier(line: WorkloadLine): QualityTier {
  if (line.quality === "frontier") return 3;
  if (line.quality === "cheapest") return 1;
  return line.taskType === "code" || line.taskType === "agentic" ? 2 : 2;
}

/** Routing assumption: this share of requests are "simple" sub-requests. */
export const ROUTING_SIMPLE_SHARE = 0.3;
/** Committed-capacity lever: flat discount (Meterline assumption, stated in UI). */
export const COMMITTED_DISCOUNT = 0.2;

function monthlyCost(m: ModelPrice, line: WorkloadLine): number {
  return requestCost(m, line.avgInputTokens, line.avgOutputTokens) * line.requestsPerMonth;
}

function clamp01(x: number): number {
  return Math.min(1, Math.max(0, Number.isFinite(x) ? x : 0));
}

/**
 * Deterministic cost engine. Levers are applied SEQUENTIALLY to the running
 * cost, in this order, so savings can never double-count:
 *   1. downgrade  — re-price the whole line on the cheapest model that meets
 *                   the quality bar (only if actually cheaper).
 *   2. caching    — repeated-prefix input tokens re-priced at cache-read rate
 *                   on the (possibly new) model; no published cache price = no saving.
 *                   Assumption: prefix is already written; one-time cache-write
 *                   cost is excluded and stated in the UI/docs.
 *   3. batch      — batchable share of the remaining cost gets the provider's
 *                   batch discount.
 *   4. routing    — ROUTING_SIMPLE_SHARE of remaining requests are assumed
 *                   simple enough for the cheapest tier-1 model; saving is the
 *                   price ratio on that share only. Skipped for frontier lines.
 *   5. committed  — flat 20% off whatever remains.
 * Each lever's saving = cost before − cost after, so the five savings sum
 * exactly to current − optimised (proven in tests/engine.test.ts).
 */
export function analyseLine(rawLine: WorkloadLine): LineResult {
  const line: WorkloadLine = {
    ...rawLine,
    requestsPerMonth: Math.max(0, rawLine.requestsPerMonth || 0),
    avgInputTokens: Math.max(0, rawLine.avgInputTokens || 0),
    avgOutputTokens: Math.max(0, rawLine.avgOutputTokens || 0),
    repeatedPrefixShare: clamp01(rawLine.repeatedPrefixShare),
    batchableShare: clamp01(rawLine.batchableShare),
  };
  const currentModel = getModel(line.modelId);
  const current = monthlyCost(currentModel, line);
  const tier = requiredTier(line);

  const eligible = MODELS.filter((m) => m.tier >= tier)
    .map((model) => ({ model, monthlyUsd: monthlyCost(model, line) }))
    .sort((a, b) => a.monthlyUsd - b.monthlyUsd);
  const topAlternatives = eligible.slice(0, 3);

  // 1. Downgrade
  const cheapest = eligible[0];
  const recommendedModel =
    cheapest && cheapest.monthlyUsd < current ? cheapest.model : currentModel;
  let running = Math.min(current, cheapest ? cheapest.monthlyUsd : current);
  const levers: LeverSaving[] = [{ lever: "downgrade", savingUsd: current - running }];

  // 2. Caching (on recommended model)
  let before = running;
  if (recommendedModel.cacheReadPer1M !== null && line.repeatedPrefixShare > 0) {
    const cachedTokensPerReq = line.avgInputTokens * line.repeatedPrefixShare;
    const savingPerReq =
      (cachedTokensPerReq *
        (recommendedModel.inputPer1M - recommendedModel.cacheReadPer1M)) /
      1_000_000;
    // Caching cannot save more than the input portion still in `running`;
    // scale by running/current-on-recommended to stay conservative after downgrade.
    const baseOnRecommended = monthlyCost(recommendedModel, line);
    const scale = baseOnRecommended > 0 ? Math.min(1, running / baseOnRecommended) : 0;
    running -= Math.max(0, savingPerReq * line.requestsPerMonth * scale);
  }
  levers.push({ lever: "caching", savingUsd: before - running });

  // 3. Batch
  before = running;
  running -= running * line.batchableShare * recommendedModel.batchDiscount;
  levers.push({ lever: "batch", savingUsd: before - running });

  // 4. Routing simple sub-requests to cheapest tier-1 model
  before = running;
  if (line.quality !== "frontier" && recommendedModel.tier > 1) {
    const cheap = MODELS.filter((m) => m.tier === 1).sort(
      (a, b) => monthlyCost(a, line) - monthlyCost(b, line),
    )[0];
    const recCost = monthlyCost(recommendedModel, line);
    if (cheap && recCost > 0) {
      const ratio = Math.max(0, 1 - monthlyCost(cheap, line) / recCost);
      running -= running * ROUTING_SIMPLE_SHARE * ratio;
    }
  }
  levers.push({ lever: "routing", savingUsd: before - running });

  // 5. Committed capacity
  before = running;
  running -= running * COMMITTED_DISCOUNT;
  levers.push({ lever: "committed", savingUsd: before - running });

  const reason =
    recommendedModel.id === currentModel.id
      ? `${currentModel.name} is already the cheapest model meeting your quality bar; savings come from pricing levers.`
      : `Switch ${currentModel.name} → ${recommendedModel.name}: meets the ${line.quality} quality bar for ${line.taskType} at a lower list price.`;

  return {
    line,
    currentModel,
    recommendedModel,
    currentMonthlyUsd: current,
    optimisedMonthlyUsd: running,
    levers,
    reason,
    topAlternatives,
  };
}

export function analyse(lines: WorkloadLine[]): Report {
  const results = lines.map(analyseLine);
  const currentMonthlyUsd = results.reduce((s, r) => s + r.currentMonthlyUsd, 0);
  const optimisedMonthlyUsd = results.reduce((s, r) => s + r.optimisedMonthlyUsd, 0);
  const leverNames: LeverSaving["lever"][] = [
    "downgrade",
    "caching",
    "batch",
    "routing",
    "committed",
  ];
  const leverTotals = leverNames.map((lever) => ({
    lever,
    savingUsd: results.reduce(
      (s, r) => s + (r.levers.find((l) => l.lever === lever)?.savingUsd ?? 0),
      0,
    ),
  }));
  const monthlySavingUsd = currentMonthlyUsd - optimisedMonthlyUsd;
  return {
    lines: results,
    currentMonthlyUsd,
    optimisedMonthlyUsd,
    monthlySavingUsd,
    annualSavingUsd: monthlySavingUsd * 12,
    leverTotals,
  };
}
