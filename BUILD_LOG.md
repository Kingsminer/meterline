# Build log

## Day 1 — 2026-12-18

Hours worked: 3

Shipped today:
- Next.js + TypeScript + Tailwind scaffold; production build passes.
- Pricing table: 18 models, 6 providers (OpenAI, Anthropic, Google, Mistral,
  DeepSeek, Llama on Groq) with cache/batch pricing where published.
  PRICING_SOURCES.md records sources and flags uncertain entries.
- Deterministic cost engine (lib/engine.ts): downgrade, caching, batch,
  routing (30% simple-share assumption), committed capacity 20%, applied
  sequentially so savings cannot double-count.
- MODEL_TIERS.md with per-task quality tiers and leaderboard sources.
- Landing page: hero, multi-line workload form with localStorage
  persistence, live results (headline numbers, per-line breakdown, lever
  chips, top-3 alternatives), >$1000/mo CTA and <$50/mo honest state.
- 8 engine tests passing, including a no-double-counting proof.
- Repo docs: README, ARCHITECTURE, TESTS, PROMPTS (stub), DEVLOG, CI workflow.

Learned:
- Lever ordering is the whole product: applying discounts to the running
  remainder makes the math explainable and the no-double-count test trivial.
- Provider pricing pages differ a lot in what they publish (cache write vs
  read, storage fees, batch terms) — the table needs explicit nulls, not zeros.

Stuck on:
- A few prices (Mistral line-up, DeepSeek small model, Groq batch terms)
  need re-verification against live pages before submission; flagged in
  PRICING_SOURCES.md rather than guessed silently.

Tomorrow:
- Plain-English intake: server route, structured LLM output, schema
  validation, review/edit UI, fallback to manual form, rate limit + daily cap.
- Lever contribution chart on the results view.
