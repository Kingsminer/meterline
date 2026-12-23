# Metrics

Status as of 23 Dec 2026: **not deployed, no analytics installed, no data.**
Meterline has no public URL yet, so every metric below is a definition and
an instrumentation plan — there are no measured values to report, and none
are invented here.

## What exists today (instrumentation in code)

- `GET /api/health` reports whether integrations (LLM intake, lead webhook)
  are configured — an uptime/config check, not user analytics.
- Email capture (`app/api/leads/route.ts`) recomputes the saving
  server-side and segments each lead (`implementation-call` > $1,000/mo,
  `report-copy` $50–$1,000/mo, `price-alerts` < $50/mo). Leads forward to
  `LEAD_WEBHOOK_URL` when set; without it they are in-memory only and reset
  on restart, so lead counts are not durable until a webhook/database is
  configured at deploy.
- Intake guards (`lib/intake-guard.ts`) track per-IP hits and reserved
  daily spend in memory; the reserved-spend figure exists in-process but
  is not exported or logged anywhere durable.
- No page analytics, no event tracking, no error reporting service is
  wired up yet. Share-link opens are not counted (reports are stateless
  URLs by design).

## North-star metric

**Reports that find a real saving and get shared** — completed reports with
a computed saving of at least $50/month whose share link is opened by a
second person. It combines the product working (a saving worth acting on)
with the distribution loop (forwarding the report) in one number.

## Funnel definitions (to instrument at deploy)

| Stage | Definition | Source |
|---|---|---|
| Visit | Unique sessions on `/` | Analytics (to add) |
| Report started | Workload edited, preset chosen, or intake submitted | Client event |
| Report completed | Results viewed with current spend > $0 | Client event |
| Intake success rate | Intake submissions returning lines ÷ submissions (fallback rate is the complement) | Server log on `/api/intake` |
| Share link copied | "Copy shareable report link" clicks | Client event |
| Shared report opened | `GET /r/<code>` with a valid code, excluding the creator where identifiable | Server log |
| Email captured | Successful `POST /api/leads`, split by segment | Lead webhook/store |
| Implementation call booked | Calls booked from the >$1,000/mo segment | Manual CRM note |
| Saving found | Distribution of computed monthly saving across completed reports (median, % in each segment) | Server-recomputed at lead capture; client event otherwise |

Derived rates to watch: visit → completed report, completed → share copied,
share copied → opened by another person, completed → email by segment, and
email → call for the >$1,000/month segment.

## Guardrail metrics

- **Intake cost:** reserved spend per day vs the $5/day cap; cap-hit days
  and rate-limit rejections (abuse or a traffic spike — either way, look).
- **Intake fallback rate:** a rising fallback rate means provider errors,
  schema rejections, or cap exhaustion; each has a different fix.
- **Pricing freshness:** days since each provider row was last verified
  (PRICING_SOURCES.md); introductory prices with known expiry (e.g. Gemini
  3.8 Flash doubling 2027-01-01) tracked as deadlines, not surprises.
- **Honest-tail share:** % of completed reports under $50/month saving. Too
  high means the audience does not have the problem; near zero would
  suggest the maths is flattering everyone.
- **Health:** `/api/health` uptime and build/test status in CI
  (`.github/workflows/ci.yml`: lint, typecheck, tests, build on push).

## Current values

| Metric | Value (23 Dec 2026) |
|---|---|
| Live URL | Not deployed yet |
| Visits / reports / shares / emails / calls | No data — not deployed |
| Revenue | $0 (nothing is sold; see UNIT_ECONOMICS.md) |
| Customer conversations | 0 of 3 completed (CUSTOMER_CONVERSATIONS.md) |
| Models / providers in pricing table | 17 models, 6 providers (Groq flagged unverified) |
| Automated tests | 28 passing (TESTS.md) |
| Commits | Six distinct days, 18–23 Dec 2026 |

## First instrumentation steps after deploy

1. Add privacy-respecting page analytics (no cookies needed for the funnel
   above) and the client events in the table.
2. Configure `LEAD_WEBHOOK_URL` so leads (with segment and computed
   saving) land somewhere durable.
3. Log intake outcomes (success / fallback reason / reserved cost) server-side
   so cost and fallback rate survive restarts.
4. Review weekly against the targets in GTM.md; replace this file's
   "no data" table with real values, dated.
