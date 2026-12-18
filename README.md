# Meterline — LLM Cost Optimizer

Meterline is a free, no-login web app for teams paying LLM API bills: describe
your workload and instantly see your current spend, cheaper models that meet
your quality bar, and the pricing levers you are missing (prompt caching,
batch pricing, routing, committed capacity), with total monthly/annual savings.

**Live URL:** _deployment pending (this week)_ · **Screenshots/demo:** _added before submission_

## Quick start

```bash
npm install
cp .env.example .env.local   # Day 1 needs no keys; intake/email keys come later
npm run dev                  # http://localhost:3000
npm test                     # cost-engine tests (vitest)
npm run build                # production build
```

Deploy: any Node host (Vercel/Netlify/Cloudflare/Render). No secrets in the
repo; see `.env.example` for required variables as features land.

## How it works

- `lib/pricing.ts` — list prices for 18 models across 6 providers
  (OpenAI, Anthropic, Google, Mistral, DeepSeek, Llama on Groq).
  Sources: [PRICING_SOURCES.md](PRICING_SOURCES.md).
- `lib/engine.ts` — deterministic cost engine. Levers apply in order
  (downgrade → caching → batch → routing → committed 20%) to the running
  cost, so savings never double-count. Quality tiers: [MODEL_TIERS.md](MODEL_TIERS.md).
- Workload form persists in `localStorage`; results update live.

## Decisions (trade-offs)

1. **Deterministic engine, LLM only for intake.** Money math must be
   auditable and testable; an LLM estimating prices would be neither.
2. **Static pricing table in code (v1).** Fast to ship and review in git;
   cost: price updates need a deploy. DB-backed pricing is the scale path.
3. **Sequential lever application.** Slightly conservative vs. optimising
   lever order per line, but explainable and provably non-double-counting.
4. **Routing assumes 30% simple requests.** A stated assumption, shown in
   the UI, instead of pretending to know the user's traffic mix.
5. **Cache-write cost excluded.** Repeated prefixes are assumed already
   cached; including write amortisation needs a unique-prefix count we
   don't ask for. Stated in UI and ARCHITECTURE.md.

## Status

Day 1 of a 6-day build (deadline 24 Dec 2026): scaffold, pricing data, cost
engine + tests, landing page with workload form and results. Plain-English
intake, email capture, shareable report URLs and OG images land Days 2–4.
See [BUILD_LOG.md](BUILD_LOG.md).
