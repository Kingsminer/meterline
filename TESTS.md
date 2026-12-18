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

Coming with Day 2 intake: ≥2 tests validating LLM structured output against
the schema (valid payload accepted, malformed/out-of-range rejected with
fallback), per the brief's minimum of 8 tests total.
