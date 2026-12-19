# Tests

Run everything: `npm test` (vitest). CI runs lint, type-check and tests on
every push to main (`.github/workflows/ci.yml`).

## tests/engine.test.ts — cost engine (8 tests)

| Test | Covers |
|---|---|
| computes current monthly cost from list prices | Exact money math vs hand-computed value |
| downgrades to a cheaper model meeting the quality bar | Downgrade lever + tier floor |
| never downgrades below frontier when quality must stay frontier | Frontier constraint, routing skipped |
| levers do not double-count: savings sum exactly to total saving | **No-double-count proof** across 3 lines; annual = monthly × 12 |
| caching and batch only save when their shares are non-zero | Lever gating on user shares |
| committed capacity is exactly 20% of the pre-committed remainder | Committed lever math |
| handles zero workload without NaN or negative savings | Edge case |
| pricing table covers 6 providers with 3 models each | Data completeness guard |

## tests/intake.test.ts — LLM intake validation + guards (10 tests, Day 2)

| Test | Covers |
|---|---|
| accepts a valid payload and keeps inferred-field markers | Happy-path schema validation |
| parses fenced JSON from the model | ```json fences tolerated |
| rejects non-JSON model output | Malformed output → fallback |
| rejects unknown models, bad enums and out-of-range shares | Schema bounds (model id, task, quality, 0..1 shares, positive volumes) |
| rejects empty and oversized line lists, and one bad line poisons the payload | 1..10 lines; whole-payload rejection |
| rejects invented inferred-field names | inferredFields must name real fields |
| hard-stops once the daily cap would be exceeded | Daily spend cap reservation |
| resets the spend counter on a new UTC day | Cap day rollover |
| rate-limits per IP inside the window, other IPs unaffected | Per-IP sliding window + retry-after |
| cost estimate is pessimistic: full output budget is always charged | Cap estimate maths |

Total: 18 tests. Not covered yet: live LLM provider call (no key in CI;
the route's fallback paths are exercised manually) and UI rendering.
