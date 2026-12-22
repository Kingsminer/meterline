import { describe, expect, it } from "vitest";
import { analyse, analyseLine, type WorkloadLine } from "../lib/engine";
import { MODELS } from "../lib/pricing";

const base: WorkloadLine = {
  modelId: "claude-opus-4.1",
  requestsPerMonth: 100_000,
  avgInputTokens: 2000,
  avgOutputTokens: 500,
  taskType: "chat",
  quality: "good",
  repeatedPrefixShare: 0.6,
  batchableShare: 0.4,
};

describe("cost engine", () => {
  it("computes current monthly cost from list prices", () => {
    const r = analyseLine({ ...base, repeatedPrefixShare: 0, batchableShare: 0 });
    // Opus 5.5: (2000*4 + 500*20)/1e6 = $0.018/req * 100k = $1,800
    expect(r.currentMonthlyUsd).toBeCloseTo(1800, 6);
  });

  it("downgrades to a cheaper model meeting the quality bar", () => {
    const r = analyseLine(base);
    expect(r.recommendedModel.id).not.toBe("claude-opus-4.1");
    expect(r.recommendedModel.tier).toBeGreaterThanOrEqual(2);
    expect(r.optimisedMonthlyUsd).toBeLessThan(r.currentMonthlyUsd);
  });

  it("never downgrades below frontier when quality must stay frontier", () => {
    const r = analyseLine({ ...base, quality: "frontier" });
    expect(r.recommendedModel.tier).toBe(3);
    // Routing is skipped for frontier lines.
    expect(r.levers.find((l) => l.lever === "routing")!.savingUsd).toBe(0);
  });

  it("levers do not double-count: savings sum exactly to total saving", () => {
    const report = analyse([
      base,
      { ...base, modelId: "gpt-4o", taskType: "code", quality: "cheapest" },
      { ...base, modelId: "gemini-2.5-pro", taskType: "agentic", quality: "frontier" },
    ]);
    const leverSum = report.leverTotals.reduce((s, l) => s + l.savingUsd, 0);
    expect(leverSum).toBeCloseTo(report.monthlySavingUsd, 6);
    expect(report.annualSavingUsd).toBeCloseTo(report.monthlySavingUsd * 12, 6);
    for (const line of report.lines) {
      const s = line.levers.reduce((a, l) => a + l.savingUsd, 0);
      expect(s).toBeCloseTo(line.currentMonthlyUsd - line.optimisedMonthlyUsd, 6);
      expect(line.optimisedMonthlyUsd).toBeGreaterThanOrEqual(0);
    }
  });

  it("caching and batch only save when their shares are non-zero", () => {
    const none = analyseLine({ ...base, repeatedPrefixShare: 0, batchableShare: 0 });
    expect(none.levers.find((l) => l.lever === "caching")!.savingUsd).toBe(0);
    expect(none.levers.find((l) => l.lever === "batch")!.savingUsd).toBe(0);
    const some = analyseLine(base);
    expect(some.optimisedMonthlyUsd).toBeLessThan(none.optimisedMonthlyUsd);
  });

  it("committed capacity is exactly 20% of the pre-committed remainder", () => {
    const r = analyseLine(base);
    const committed = r.levers.find((l) => l.lever === "committed")!.savingUsd;
    // optimised = 80% of remainder, so committed saving = optimised * 0.25
    expect(committed).toBeCloseTo(r.optimisedMonthlyUsd * 0.25, 6);
  });

  it("handles zero workload without NaN or negative savings", () => {
    const r = analyse([{ ...base, requestsPerMonth: 0 }]);
    expect(r.currentMonthlyUsd).toBe(0);
    expect(r.optimisedMonthlyUsd).toBe(0);
    expect(Number.isFinite(r.monthlySavingUsd)).toBe(true);
  });

  it("pricing table covers 6 providers, at least 2 models each", () => {
    // DeepSeek's current API sells exactly 2 models (re-verified
    // 2026-12-21), so symmetry is not forced with a retired model.
    const providers = new Map<string, number>();
    for (const m of MODELS) providers.set(m.provider, (providers.get(m.provider) ?? 0) + 1);
    expect(providers.size).toBe(6);
    for (const count of providers.values()) expect(count).toBeGreaterThanOrEqual(2);
    expect(MODELS).toHaveLength(17);
  });
});
