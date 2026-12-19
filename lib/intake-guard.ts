/**
 * Abuse + cost guards for the LLM intake route.
 *
 * - Per-IP rate limit: sliding window, in memory.
 * - Hard daily spend cap: every call RESERVES its worst-case estimated cost
 *   before the provider is contacted, and the reservation is kept even if
 *   the call then fails. That makes the cap a hard ceiling (we may stop
 *   slightly early, never late) without needing provider billing webhooks.
 *
 * Both stores are in-memory, so they are per server instance. That is the
 * right trade-off for a single-instance MVP deploy; the scale path is a
 * shared store (Postgres/Redis) behind the same interface — see
 * ARCHITECTURE.md. A process restart resets the day's counter, which is
 * why the cap default is small ($5/day).
 */

export interface GuardDecision {
  allowed: boolean;
  reason?: "rate_limited" | "daily_cap_reached";
  retryAfterSeconds?: number;
}

export class IntakeGuard {
  private hits = new Map<string, number[]>();
  private dayKey = "";
  private reservedUsdToday = 0;

  constructor(
    private readonly dailyCapUsd: number,
    private readonly maxPerWindow = 5,
    private readonly windowMs = 10 * 60 * 1000,
    private readonly now: () => number = Date.now,
  ) {}

  private rollDay(): void {
    const today = new Date(this.now()).toISOString().slice(0, 10); // UTC day
    if (today !== this.dayKey) {
      this.dayKey = today;
      this.reservedUsdToday = 0;
    }
  }

  /** Check rate limit + cap and, if allowed, reserve the estimated cost. */
  tryReserve(ip: string, estimatedCostUsd: number): GuardDecision {
    this.rollDay();
    const t = this.now();

    const recent = (this.hits.get(ip) ?? []).filter((ts) => t - ts < this.windowMs);
    if (recent.length >= this.maxPerWindow) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((this.windowMs - (t - recent[0])) / 1000),
      );
      this.hits.set(ip, recent);
      return { allowed: false, reason: "rate_limited", retryAfterSeconds };
    }

    if (this.reservedUsdToday + estimatedCostUsd > this.dailyCapUsd) {
      return { allowed: false, reason: "daily_cap_reached" };
    }

    recent.push(t);
    this.hits.set(ip, recent);
    this.reservedUsdToday += estimatedCostUsd;
    return { allowed: true };
  }

  get spentTodayUsd(): number {
    this.rollDay();
    return this.reservedUsdToday;
  }
}

/**
 * Worst-case cost estimate for one intake call: input tokens approximated
 * from character count (chars/4, rounded up) plus the full output token
 * budget, at the configured intake-model prices. Deliberately pessimistic
 * so the daily cap is never overshot.
 */
export function estimateIntakeCostUsd(
  inputChars: number,
  systemPromptChars: number,
  maxOutputTokens: number,
  inputPer1M: number,
  outputPer1M: number,
): number {
  const inputTokens = Math.ceil((inputChars + systemPromptChars) / 4);
  return (inputTokens * inputPer1M + maxOutputTokens * outputPer1M) / 1_000_000;
}
