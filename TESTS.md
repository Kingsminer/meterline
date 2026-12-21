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
| pricing table covers 6 providers, at least 2 models each | Data completeness guard (DeepSeek sells 2) |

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

## tests/share.test.ts — shareable report links (3 tests, Day 3)

| Test | Covers |
|---|---|
| round-trips workload lines through the share code | Encode → decode identity, version prefix |
| rejects corrupted, unversioned and oversized codes | Tamper/corruption handling, length cap |
| rejects a tampered code with an unknown model or bad share | Same strict schema as intake |

## tests/leads.test.ts — email capture (2 tests, Day 3)

| Test | Covers |
|---|---|
| segments by monthly saving with honest tails | $50 / $1,000 boundaries |
| normalises valid emails and rejects invalid ones | Trim/lowercase, format validation |

## tests/workload.test.ts — sanitisation, presets, pricing sanity (5 tests, Day 4)

| Test | Covers |
|---|---|
| replaces removed/unknown models instead of crashing the engine | Old localStorage after a model removal |
| clamps NaN, negatives and shares above 100% | Form input hygiene |
| always returns 1..MAX_LINES lines from stored state | Corrupted/oversized storage |
| every preset uses a current model and produces a finite report | Example workloads stay valid |
| pricing table sanity: positive prices, cache never above input | Re-verified Mistral/DeepSeek values pinned |

Total: 28 tests. Not covered yet: live LLM provider call (no key in CI;
the route's fallback paths are exercised manually) and UI rendering.
Day 3 manual smoke test against the production build: home 200,
`/api/health` ok, report page renders, OG image returns PNG, lead capture
returns the implementation-call segment, bad email returns 400, corrupted
report link shows the friendly error page.
