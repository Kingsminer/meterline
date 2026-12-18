# Architecture

## Stack and why

- **Next.js (App Router) + TypeScript** — one deployable unit for UI, server
  routes (LLM intake, lead capture) and dynamic OG images; TypeScript because
  the cost engine is money math and types catch unit mistakes.
- **Tailwind CSS** — fast, no design-system dependency for an MVP.
- **Vitest** — engine tests run in <1s, same TS config as the app.
- No database yet (Day 1): workload persists in `localStorage`. Lead capture
  and shareable reports (Days 3–4) will add a hosted Postgres (Neon/Supabase
  free tier) behind server routes only.

## Data flow (Day 1)

```
Browser form (workload lines, localStorage)
        │
        ▼
lib/engine.ts  analyse(lines)  ── pure, deterministic, no network
        │        uses lib/pricing.ts (static list-price table)
        ▼
Results view (headline numbers, per-line breakdown, lever chips)
```

Planned (Days 2–4): plain-English intake → server route → LLM structured
output → schema validation → user reviews/edits lines → same engine.
Email capture + shareable report URL + OG image → server routes + DB.

## Cost engine lever order (no double-counting)

Levers apply sequentially to the running cost; each saving = before − after,
so savings sum exactly to the total (tested):

1. **Downgrade** to cheapest model meeting the quality tier (MODEL_TIERS.md).
2. **Prompt caching** on the repeated-prefix share of input tokens, at the
   recommended model's cache-read price. Assumption: prefix already written;
   one-time cache-write cost excluded and stated in UI.
3. **Batch pricing** on the share of requests that can wait 24h.
4. **Routing**: assumes 30% of requests are simple sub-requests routable to
   the cheapest tier-1 model; skipped for frontier lines.
5. **Committed capacity**: flat 20% off the remainder (brief's assumption).

Why this order: model choice changes every unit price, so it goes first;
caching changes input price before volume discounts; batch/routing change
which requests pay full price; committed capacity is a contract discount on
whatever is left, so it goes last.

## Bounding LLM cost/latency (Day 2 intake)

Server route only, API key never in client bundle. Per-IP rate limit, max
input length, hard daily spend cap ($5) with graceful fallback to the manual
form when the cap is hit. The LLM only extracts structured workload lines;
all money math stays deterministic code.

## At 10,000 reports/day

Engine is pure CPU (microseconds/line) — scales horizontally with the web
tier. Bottlenecks become: DB writes for reports/leads (add indexes, queue
email sends), OG image generation (cache per report id), and LLM intake cost
(cap + cache identical inputs). Pricing table moves to a versioned DB table
with an admin update path instead of a code deploy.
