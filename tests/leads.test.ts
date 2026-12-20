import { describe, expect, it } from "vitest";
import { normaliseEmail, segmentForSaving } from "../lib/leads";

describe("email capture", () => {
  it("segments by monthly saving with honest tails", () => {
    expect(segmentForSaving(5000)).toBe("implementation-call");
    expect(segmentForSaving(1000.01)).toBe("implementation-call");
    expect(segmentForSaving(1000)).toBe("report-copy");
    expect(segmentForSaving(50)).toBe("report-copy");
    expect(segmentForSaving(49.99)).toBe("price-alerts");
    expect(segmentForSaving(0)).toBe("price-alerts");
  });

  it("normalises valid emails and rejects invalid ones", () => {
    expect(normaliseEmail("  Founder@Company.COM ")).toBe("founder@company.com");
    expect(normaliseEmail("not-an-email")).toBeNull();
    expect(normaliseEmail("a@b")).toBeNull();
    expect(normaliseEmail("")).toBeNull();
    expect(normaliseEmail(42)).toBeNull();
    expect(normaliseEmail(undefined)).toBeNull();
  });
});
