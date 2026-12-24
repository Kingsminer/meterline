# Meterline — LLM Cost Optimizer

Meterline is a free, no-login web app for teams paying LLM API bills: describe
your workload and instantly see your current spend, cheaper models that meet
your quality bar, and the pricing levers you are missing (prompt caching,
batch pricing, routing, committed capacity), with total monthly/annual savings.

**Live URL:** https://meterline-omkar.netlify.app

![Meterline home and workload form](docs/screenshots/home-form.png)

![Meterline results — $2,400/mo current spend optimised to $62/mo](docs/screenshots/results.png)

## Quick start

```bash
npm install
cp .env.example .env.local   # optional: LLM_API_KEY enables plain-English intake
npm run dev                  # http://localhost:3000
npm test                     # cost-engine tests (vitest)
npm run build                # production build
```

Deploy: any Node host (Vercel/Netlify/Cloudflare/Render) — step-by-step in
[DEPLOY.md](DEPLOY.md). No secrets in the repo; see `.env.example`.

## How it works

- `lib/pricing.ts` — list prices for 17 models across 6 providers
  (all providers re-verified 2026-12-21/22; Groq still flagged)
  (OpenAI, Anthropic, Google, Mistral, DeepSeek, Llama on Groq).
  Sources: [PRICING_SOURCES.md](PRICING_SOURCES.md).
- `lib/engine.ts` — deterministic cost engine. Levers apply in order
  (downgrade → caching → batch → routing → committed 20%) to the running
  cost, so savings never double-count. Quality tiers: [MODEL_TIERS.md](MODEL_TIERS.md).
- Workload form persists in `localStorage`; results update live, with a
  lever-contribution chart whose bars sum exactly to the total saving.
- `lib/share.ts` + `app/r/[code]/` — shareable report links: the workload
  is encoded (versioned, schema-validated) into the URL itself, so reports
  need no database and never expire. Each report page recomputes the numbers
  server-side and ships a dynamic OG image with the headline saving.
- `app/api/leads/route.ts` + `lib/leads.ts` — email capture segmented by
  computed saving (recomputed server-side, never trusted from the client):
  over $1,000/mo gets an implementation-call offer, under $50/mo is told
  honestly the stack is already efficient and offered price-drop alerts.
  Leads forward to `LEAD_WEBHOOK_URL` when set (in-memory preview otherwise).
- `app/api/intake/route.ts` + `lib/intake.ts` — plain-English intake: an LLM
  (any OpenAI-compatible endpoint) extracts structured workload lines,
  validated against a strict schema before they fill the editable form.
  AI-guessed fields are badged for review. Per-IP rate limit and a hard
  daily spend cap (default $5, worst-case cost reserved up front) bound
  abuse and cost; every failure falls back to the manual form. Prompt and
  rationale: [PROMPTS.md](PROMPTS.md).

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

Day 6 of a 6-day build (deadline 24 Dec 2026): Day 1 shipped scaffold,
pricing data, cost engine and landing page; Day 2 added plain-English
intake with schema validation, rate limit + hard daily spend cap, and the
lever-contribution chart; Day 3 added shareable report links with dynamic
OG images, segmented email capture, a health endpoint and deploy prep;
Day 4 re-verified Mistral/DeepSeek pricing against official pages
(corrected line-ups, 17 models), added example-workload presets, input
sanitisation, an in-page price list and accessibility polish (28 tests).
Day 5 re-verified OpenAI (unchanged), Anthropic and Google: retired
Opus 4.1/Sonnet 4.5 and rerouted Gemini 2.5 rows replaced with the
current billed line-ups (Opus/Sonnet/Haiku 5.5, Gemini 3.8 Flash /
3.5 Flash-Lite), ids kept stable; added SUBMISSION.md checklist and the
USER_INTERVIEWS.md template (to be filled from real conversations).
Day 6 (23 Dec) finalised the submission docs — [RETRO.md](RETRO.md),
[GTM.md](GTM.md), [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md),
[CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md),
[LANDING_COPY.md](LANDING_COPY.md), [METRICS.md](METRICS.md) — and re-ran
tests, typecheck, lint and the production build. The product is deployed
live on Netlify (https://meterline-omkar.netlify.app) and has no users or
revenue yet; the metrics and customer files say so plainly instead of
inventing numbers.
Remaining before submission: a fresh LLM key in host env vars only and
3 real user interviews. Screenshots are above, and the live URL and a share
link were checked loading without login. See [SUBMISSION.md](SUBMISSION.md).
See [BUILD_LOG.md](BUILD_LOG.md).
