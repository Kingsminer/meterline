import { describe, expect, it } from "vitest";
import type { WorkloadLine } from "../lib/engine";
import { decodeShareCode, encodeShareCode } from "../lib/share";

const LINE: WorkloadLine = {
  modelId: "gpt-4o",
  requestsPerMonth: 300_000,
  avgInputTokens: 2500,
  avgOutputTokens: 400,
  taskType: "chat",
  quality: "good",
  repeatedPrefixShare: 0.6,
  batchableShare: 0,
};

describe("shareable report links", () => {
  it("round-trips workload lines through the share code", () => {
    const code = encodeShareCode([LINE, { ...LINE, modelId: "claude-sonnet-4.5" }]);
    expect(code.startsWith("v1.")).toBe(true);
    const decoded = decodeShareCode(code);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.lines).toHaveLength(2);
      expect(decoded.lines[0]).toEqual(LINE);
      expect(decoded.lines[1].modelId).toBe("claude-sonnet-4.5");
    }
  });

  it("rejects corrupted, unversioned and oversized codes", () => {
    expect(decodeShareCode("not-a-code").ok).toBe(false);
    expect(decodeShareCode("v1.!!!not-base64!!!").ok).toBe(false);
    expect(decodeShareCode("v2." + encodeShareCode([LINE]).slice(3)).ok).toBe(false);
    expect(decodeShareCode("v1." + "a".repeat(5000)).ok).toBe(false);
    expect(decodeShareCode("").ok).toBe(false);
  });

  it("rejects a tampered code with an unknown model or bad share", () => {
    const badModel = encodeShareCode([{ ...LINE, modelId: "gpt-99-ultra" }]);
    expect(decodeShareCode(badModel).ok).toBe(false);
    const badShare = encodeShareCode([{ ...LINE, repeatedPrefixShare: 1.5 }]);
    expect(decodeShareCode(badShare).ok).toBe(false);
  });
});
