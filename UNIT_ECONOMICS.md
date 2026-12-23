# Unit economics

Status as of 23 Dec 2026: **not deployed, no users, no revenue.** This file
models the cost of running Meterline from its actual architecture and
labels every assumption. There are no measured per-user costs yet; the only
hard numbers are the caps and prices already in the code.

## Cost structure from the architecture

Meterline is a single Next.js app with **no database** in the current
feature set:

- Workload state lives in the browser (`localStorage`); shareable reports
  encode the workload in the URL and recompute server-side.
- The cost engine (`lib/engine.ts`) is pure CPU over a static pricing
  table — microseconds per line, no network, no per-report variable cost.
- Email capture forwards to `LEAD_WEBHOOK_URL` when configured, otherwise
  keeps leads in memory (reset on restart).
- The only metered external service is the optional LLM used for
  plain-English intake (`app/api/intake/route.ts`). Without a key, intake
  falls back to the manual form and the app costs nothing to run beyond
  hosting.

So marginal cost per report is effectively zero; the two real cost lines
are hosting and intake LLM calls.

## Hosting

- **Assumption:** free tier of a Node host (Netlify/Vercel) is sufficient
  for launch traffic; the app is one deployable unit with no database,
  queues, or background jobs. DEPLOY.md documents both hosts.
- **When it stops being free:** sustained traffic beyond free-tier
  bandwidth/function limits, or adding a database/shared store for leads
  and intake guards (the documented scale path in ARCHITECTURE.md).
  Budget then is a small fixed monthly amount, not per-user — exact tier
  pricing to be checked at that point, not guessed here.

## LLM intake cost (the capped variable cost)

Guards in code (`lib/intake-guard.ts`, `app/api/intake/route.ts`):

- Input capped at 4,000 characters; output budget 1,200 tokens.
- Per-IP rate limit: 5 calls / 10 minutes.
- **Hard daily spend cap: $5/day by default**
  (`LLM_DAILY_SPEND_CAP_USD`), enforced by reserving each call's
  worst-case estimated cost before contacting the provider, so the cap can
  stop intake early but never overshoot. Caveat: the counter is in-memory
  per instance and resets on restart, so the ceiling is per instance, not
  global (ARCHITECTURE.md).

Per-call estimate at the default intake model prices in `.env.example`
(gpt-4o-mini: $0.15 input / $0.60 output per 1M tokens):

- Output: 1,200 tokens × $0.60/1M = **$0.00072** worst case.
- Input: description (≤4,000 chars ≈ ≤1,000 tokens) plus system prompt,
  roughly 1,000–2,000 tokens × $0.15/1M ≈ **$0.00015–$0.00030**.
- **Total ≈ $0.001 per intake call, worst case** (assumption: default
  model and prices; a different `LLM_MODEL` changes this, and
  `LLM_INPUT_PER_1M` / `LLM_OUTPUT_PER_1M` exist so the cap estimate
  tracks it).

What that means in practice:

- The $5/day cap is an abuse ceiling, not an expected spend: at ~$0.001 per
  call it allows on the order of thousands of intake calls per day before
  intake pauses and the manual form takes over.
- Absolute worst case if the cap were hit every day: **$5 × 30 = $150/month**
  per instance. Expected case at launch traffic (tens of reports/day, only
  some using intake): **well under $1/month**.
- A free-tier provider key (e.g. Groq via `LLM_BASE_URL`) could make this
  $0; the cap stays as protection either way.

## Revenue side (hypothesis only)

Nothing is sold today and no price is set. Email capture already segments
by computed saving, which is where revenue would attach (see GTM.md):

- **>$1,000/month saving:** implementation-call offer. Any fee that is a
  small fraction of one month's saving is easy to justify for the buyer;
  the open question is conversion and delivery time, not arithmetic.
- **$50–$1,000/month:** report copy + price-change notes today; a possible
  low-priced monitoring subscription later, only if price tracking is
  automated.
- **<$50/month:** told honestly they are already efficient; price-drop
  alerts only. Deliberately $0 revenue — this segment buys trust, not
  income.

Break-even framing (illustrative, not a forecast): at free-tier hosting
plus under $1/month expected intake cost, a single paid implementation
engagement covers running costs for a long time. The binding constraint is
founder time for calls and pricing-table maintenance, not infrastructure.

## What is not counted

- Founder time (build: ~2–3 hours/day over 6 days, per BUILD_LOG.md;
  ongoing: pricing re-verification and support).
- Domain, email sending, analytics, or payment processing — none are set
  up yet; each would be a small fixed cost to record here when added.
- Taxes/fees on any future revenue.

## To revisit after deploy

Replace assumptions with measurements: actual intake calls/day and cost,
hosting tier usage, report → email → call conversion by segment
(METRICS.md), and time spent per implementation call. Until then, treat
every figure above except the $5/day cap and the per-call token maths as
an assumption.
