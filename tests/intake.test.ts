import { describe, expect, it } from "vitest";
import { parseIntakeResponse, validateIntakePayload } from "../lib/intake";
import { IntakeGuard, estimateIntakeCostUsd } from "../lib/intake-guard";

const validLine = {
  modelId: "gpt-4o",
  requestsPerMonth: 300_000,
  avgInputTokens: 2500,
  avgOutputTokens: 400,
  taskType: "chat",
  quality: "good",
  repeatedPrefixShare: 0.6,
  batchableShare: 0.1,
  inferredFields: ["repeatedPrefixShare"],
};

describe("intake schema validation", () => {
  it("accepts a valid payload and keeps inferred-field markers", () => {
    const result = validateIntakePayload({ lines: [validLine] });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.lines[0].modelId).toBe("gpt-4o");
      expect(result.lines[0].inferredFields).toEqual(["repeatedPrefixShare"]);
    }
  });

  it("parses fenced JSON from the model", () => {
    const result = parseIntakeResponse(
      "```json\n" + JSON.stringify({ lines: [validLine] }) + "\n```",
    );
    expect(result.ok).toBe(true);
  });

  it("rejects non-JSON model output", () => {
    expect(parseIntakeResponse("Sure! Here is your workload...").ok).toBe(false);
  });

  it("rejects unknown models, bad enums and out-of-range shares", () => {
    expect(
      validateIntakePayload({ lines: [{ ...validLine, modelId: "gpt-99-ultra" }] }).ok,
    ).toBe(false);
    expect(
      validateIntakePayload({ lines: [{ ...validLine, taskType: "poetry" }] }).ok,
    ).toBe(false);
    expect(
      validateIntakePayload({ lines: [{ ...validLine, quality: "perfect" }] }).ok,
    ).toBe(false);
    expect(
      validateIntakePayload({ lines: [{ ...validLine, repeatedPrefixShare: 1.5 }] }).ok,
    ).toBe(false);
    expect(
      validateIntakePayload({ lines: [{ ...validLine, requestsPerMonth: -5 }] }).ok,
    ).toBe(false);
    expect(
      validateIntakePayload({ lines: [{ ...validLine, avgInputTokens: "lots" }] }).ok,
    ).toBe(false);
  });

  it("rejects empty and oversized line lists, and one bad line poisons the payload", () => {
    expect(validateIntakePayload({ lines: [] }).ok).toBe(false);
    expect(
      validateIntakePayload({ lines: Array(11).fill(validLine) }).ok,
    ).toBe(false);
    expect(
      validateIntakePayload({
        lines: [validLine, { ...validLine, batchableShare: 2 }],
      }).ok,
    ).toBe(false);
    expect(validateIntakePayload(null).ok).toBe(false);
    expect(validateIntakePayload({}).ok).toBe(false);
  });

  it("rejects invented inferred-field names", () => {
    expect(
      validateIntakePayload({
        lines: [{ ...validLine, inferredFields: ["monthlyBillUsd"] }],
      }).ok,
    ).toBe(false);
  });
});

describe("intake spend cap and rate limit", () => {
  it("hard-stops once the daily cap would be exceeded", () => {
    const guard = new IntakeGuard(0.05, 100, 60_000, () => 1_700_000_000_000);
    expect(guard.tryReserve("1.2.3.4", 0.02).allowed).toBe(true);
    expect(guard.tryReserve("1.2.3.4", 0.02).allowed).toBe(true);
    const blocked = guard.tryReserve("1.2.3.4", 0.02);
    expect(blocked.allowed).toBe(false);
    expect(blocked.reason).toBe("daily_cap_reached");
    expect(guard.spentTodayUsd).toBeCloseTo(0.04, 10);
  });

  it("resets the spend counter on a new UTC day", () => {
    let now = Date.UTC(2026, 11, 19, 23, 59);
    const guard = new IntakeGuard(0.03, 100, 60_000, () => now);
    expect(guard.tryReserve("1.2.3.4", 0.02).allowed).toBe(true);
    expect(guard.tryReserve("1.2.3.4", 0.02).allowed).toBe(false);
    now = Date.UTC(2026, 11, 20, 0, 1);
    expect(guard.tryReserve("1.2.3.4", 0.02).allowed).toBe(true);
  });

  it("rate-limits per IP inside the window, other IPs unaffected", () => {
    let now = 1_700_000_000_000;
    const guard = new IntakeGuard(100, 3, 60_000, () => now);
    for (let i = 0; i < 3; i++) {
      expect(guard.tryReserve("1.2.3.4", 0.001).allowed).toBe(true);
    }
    const blocked = guard.tryReserve("1.2.3.4", 0.001);
    expect(blocked.allowed).toBe(false);
    expect(blocked.reason).toBe("rate_limited");
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    expect(guard.tryReserve("5.6.7.8", 0.001).allowed).toBe(true);
    now += 61_000;
    expect(guard.tryReserve("1.2.3.4", 0.001).allowed).toBe(true);
  });

  it("cost estimate is pessimistic: full output budget is always charged", () => {
    const estimate = estimateIntakeCostUsd(4000, 2000, 1200, 0.15, 0.6);
    // input 1500 tokens * $0.15/1M + 1200 output * $0.60/1M
    expect(estimate).toBeCloseTo(0.000225 + 0.00072, 10);
    expect(estimate).toBeGreaterThan(0);
  });
});
