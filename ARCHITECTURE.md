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

## Data flow (Day 2 intake)

```
Plain-English description (browser)
        │  POST /api/intake (server route, key stays server-side)
        ▼
Rate limit (5/IP/10min) + hard daily spend cap reservation ($5 default)
        ▼
LLM structured output (JSON) → lib/intake.ts schema validation
        │  invalid / timeout / cap hit → { fallback: true }, manual form
        ▼
Lines fill the editable form, AI-guessed fields badged → same engine
```

## Data flow (Day 3 share + leads)

```
Copy share link → /r/v1.<base64url workload tuples>   (lib/share.ts)
        │  decoded + strict-schema validated server-side
        ▼
Report page + dynamic OG image (next/og) — same deterministic engine
Email capture → POST /api/leads → saving recomputed server-side from the
share code → segment (call / report copy / price alerts) → LEAD_WEBHOOK_URL
forward, or in-memory store in preview
```

Why no database yet: encoding the workload in the URL makes reports
self-contained, free to host anywhere and impossible to expire; the costs
are that anyone with the link sees the workload (stated in the UI) and
there is no revocation. A DB-backed short-id is the scale path if reports
need privacy or analytics. Leads follow the same pattern: webhook-first,
database behind the same route when volume justifies it.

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

Server route only (`app/api/intake/route.ts`), API key never in client
bundle. Input capped at 4,000 chars, per-IP rate limit 5 calls/10 min, and
a hard daily spend cap (default $5): each call reserves its worst-case
estimated cost before the provider is contacted and keeps the reservation
on failure, so the cap can stop intake early but never overshoot. Guards
are in-memory per instance (`lib/intake-guard.ts`) — right for a
single-instance MVP; a shared store (Postgres/Redis) behind the same
interface is the scale path, and a restart resetting the counter is why
the default cap is small. Provider is any OpenAI-compatible endpoint
(`LLM_BASE_URL`/`LLM_MODEL`); with no key configured, intake returns a
clear fallback and the manual form does the same maths. The LLM only
extracts structured workload lines; all money math stays deterministic
code. Prompt + rationale: PROMPTS.md.

## At 10,000 reports/day

Engine is pure CPU (microseconds/line) — scales horizontally with the web
tier. Bottlenecks become: DB writes for reports/leads (add indexes, queue
email sends), OG image generation (cache per report id), and LLM intake cost
(cap + cache identical inputs). Pricing table moves to a versioned DB table
with an admin update path instead of a code deploy.
