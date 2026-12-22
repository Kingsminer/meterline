import { describe, expect, it } from "vitest";
import { analyse, type WorkloadLine } from "../lib/engine";
import { MODELS } from "../lib/pricing";
import {
  FALLBACK_MODEL_ID,
  MAX_LINES,
  PRESETS,
  percentToShare,
  sanitizeLine,
  sanitizeLines,
} from "../lib/workload";

const fallback: WorkloadLine = {
  modelId: "claude-sonnet-4.5",
  requestsPerMonth: 1000,
  avgInputTokens: 1000,
  avgOutputTokens: 200,
  taskType: "chat",
  quality: "good",
  repeatedPrefixShare: 0.5,
  batchableShare: 0.2,
};

describe("workload sanitisation (Day 4)", () => {
  it("replaces removed/unknown models instead of crashing the engine", () => {
    // deepseek-v2-lite was removed from the pricing table on 2026-12-21;
    // an old localStorage line referencing it must not throw.
    const line = sanitizeLine({ ...fallback, modelId: "deepseek-v2-lite" });
    expect(line.modelId).toBe(FALLBACK_MODEL_ID);
    expect(() => analyse([line])).not.toThrow();
  });

  it("clamps NaN, negatives and shares above 100%", () => {
    const line = sanitizeLine({
      modelId: "gpt-4o",
      requestsPerMonth: Number.NaN,
      avgInputTokens: -500,
      avgOutputTokens: 999_999_999,
      taskType: "nonsense",
      quality: "perfect",
      repeatedPrefixShare: 1.5,
      batchableShare: -0.2,
    });
    expect(line.requestsPerMonth).toBe(0);
    expect(line.avgInputTokens).toBe(0);
    expect(line.avgOutputTokens).toBe(2_000_000);
    expect(line.taskType).toBe("chat");
    expect(line.quality).toBe("good");
    expect(line.repeatedPrefixShare).toBe(1);
    expect(line.batchableShare).toBe(0);
    expect(percentToShare(150)).toBe(1);
    expect(percentToShare("abc")).toBe(0);
  });

  it("always returns 1..MAX_LINES lines from stored state", () => {
    expect(sanitizeLines(null, fallback)).toEqual([fallback]);
    expect(sanitizeLines([], fallback)).toEqual([fallback]);
    const many = sanitizeLines(Array(25).fill(fallback), fallback);
    expect(many).toHaveLength(MAX_LINES);
  });

  it("every preset uses a current model and produces a finite report", () => {
    const ids = new Set(MODELS.map((m) => m.id));
    for (const preset of PRESETS) {
      for (const line of preset.lines) expect(ids.has(line.modelId)).toBe(true);
      const report = analyse(preset.lines);
      expect(report.currentMonthlyUsd).toBeGreaterThan(0);
      expect(Number.isFinite(report.monthlySavingUsd)).toBe(true);
      expect(report.optimisedMonthlyUsd).toBeLessThan(report.currentMonthlyUsd);
    }
  });

  it("pricing table sanity: positive prices, cache never above input", () => {
    for (const m of MODELS) {
      expect(m.inputPer1M).toBeGreaterThan(0);
      expect(m.outputPer1M).toBeGreaterThan(0);
      if (m.cacheReadPer1M !== null) {
        expect(m.cacheReadPer1M).toBeLessThan(m.inputPer1M);
      }
      expect(m.batchDiscount).toBeGreaterThanOrEqual(0);
      expect(m.batchDiscount).toBeLessThanOrEqual(0.5);
    }
    // Re-verified 2026-12-21 against official pages (PRICING_SOURCES.md).
    const byId = new Map(MODELS.map((m) => [m.id, m]));
    expect(byId.get("mistral-large")!.inputPer1M).toBe(0.7);
    // Re-verified 2026-12-22: retired Anthropic/Google rows replaced with
    // the current billed line-up, ids kept stable for saved state.
    expect(byId.get("claude-opus-4.1")!.name).toBe("Claude Opus 5.5");
    expect(byId.get("claude-opus-4.1")!.inputPer1M).toBe(4);
    expect(byId.get("claude-sonnet-4.5")!.outputPer1M).toBe(10);
    expect(byId.get("gemini-2.5-pro")!.name).toBe("Gemini 3.8 Flash");
    expect(byId.get("gpt-4o")!.inputPer1M).toBe(2.5);
    expect(byId.get("deepseek-v3")!.name).toContain("Flash");
    expect(byId.has("deepseek-v2-lite")).toBe(false);
  });
});
