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

## Day 2 — 2026-12-19

Hours worked: 2.5

Shipped today:
- Plain-English intake end to end: textarea UI, server route
  (app/api/intake/route.ts), structured LLM output (any OpenAI-compatible
  endpoint, default gpt-4o-mini, temperature 0, JSON mode, 20s timeout).
- Strict schema validation in lib/intake.ts: model id must exist in the
  pricing table, enums and numeric bounds enforced, 1-10 lines, one bad
  line rejects the whole payload. AI-guessed fields are returned as
  inferredFields and badged in the UI until the user edits them.
- Abuse/cost guards in lib/intake-guard.ts: input capped at 4,000 chars,
  per-IP rate limit (5 calls / 10 min), hard daily spend cap (default $5)
  that reserves each call's worst-case estimated cost before contacting
  the provider, so the cap can stop early but never overshoot.
- Graceful fallback everywhere: no key, timeout, invalid output, rate
  limit and cap exhaustion all return { fallback: true } and keep the
  manual form working. Verified by smoke test against the production
  build (no-key path returns the fallback message, home page 200).
- Lever-contribution chart on the results view; bars sum exactly to the
  total saving.
- 10 new tests (18 total): intake validation (valid, fenced, malformed,
  unknown model, out-of-range, oversized) plus spend-cap, day-rollover,
  rate-limit and cost-estimate tests. Tests, typecheck, lint and
  production build all pass.
- Docs: PROMPTS.md now records the full prompt, rationale and bounds;
  README, ARCHITECTURE, TESTS and .env.example updated.

Learned:
- Reserving worst-case cost up front is the simplest way to make a daily
  LLM budget a hard ceiling without billing webhooks; the price is
  stopping slightly early, which is the right side to err on.
- Whole-payload rejection beats partial repair: half-guessed workload
  lines would produce a confident-looking but wrong savings number.

Stuck on:
- No LLM API key available yet, so the prompt is unit-tested against the
  schema but not yet tuned against live model output. First live check
  happens when a key is configured at deploy time (noted in PROMPTS.md).
- Intake guards are in-memory per instance; fine for a single-instance
  MVP deploy, shared store is the scale path (ARCHITECTURE.md).

Tomorrow:
- Shareable report link (encoded report state) + OG image.
- Email capture with honest <$50/mo and >$1000/mo states.
- Deploy preparation (Vercel/Netlify) so the live URL exists early.

## Day 3 — 2026-12-20

Hours worked: 2.5

Shipped today:
- Shareable report links with no database: the workload is encoded as
  versioned base64url tuples in /r/<code> (lib/share.ts), decoded and
  validated server-side with the same strict schema as LLM intake, so a
  tampered link is rejected whole. Report page recomputes the numbers with
  the deterministic engine; dynamic OG image (next/og) shows the headline
  saving in link previews; page metadata carries the saving too.
- "Copy shareable report link" on the home page, with plain copy that
  anyone with the link can see the report.
- Email capture (components/EmailCapture.tsx, app/api/leads/route.ts,
  lib/leads.ts) segmented by saving recomputed server-side from the share
  code: >$1,000/mo implementation-call offer, $50–$1,000 report copy,
  <$50/mo honest "already efficient" + price-drop alerts. Leads forward to
  LEAD_WEBHOOK_URL when configured; in-memory store keeps the flow working
  in preview (documented as reset-on-restart).
- Deploy preparation: DEPLOY.md (Vercel/Netlify steps, env vars, smoke
  checklist), GET /api/health reporting which integrations are configured,
  .env.example updated.
- 5 new tests (23 total): share round-trip/corruption/tamper, lead
  segmentation boundaries and email normalisation. Tests, typecheck, lint
  and production build all pass; production smoke test verified home,
  health, report page, OG PNG, lead capture segment, bad-email 400 and
  corrupted-link error page.

Learned:
- Encoding state in the URL removes the database from the critical path
  entirely; the honest costs are link visibility and no revocation, both
  acceptable for a free report and stated in the UI/docs.
- next/og (Satori) is strict: every multi-child element needs explicit
  display:flex and interpolated text should be a single string — caught by
  smoke-testing the OG route, not just building it.

Stuck on:
- Live deploy still needs a Vercel/Netlify account and an LLM API key for
  live intake; DEPLOY.md makes both a few clicks once accounts exist.
- Lead storage is webhook-or-memory until a database is provisioned.

Tomorrow:
- Pricing re-verification against live provider pages (flagged Day 1).
- Accessibility/UX polish pass and empty/error states.
- Submission assets: screenshots, README live-URL slot, final checks.

## Day 4 — 2026-12-21

Hours worked: 2.5

Shipped today:
- Pricing re-verification of the three flagged providers against official
  pages. Mistral line-up had changed: now Large 4 $0.70/$2.10 (cached input
  $0.07), Magistral Medium $2/$5, Small 4 $0.15/$0.60; batch 50% confirmed
  in the official pricing FAQ. DeepSeek's API now sells exactly two models
  (V4 Pro, V4.1 Flash) with peak/off-peak pricing — peak prices used so
  savings are never overstated, retired R1/V3/V2 Lite replaced/removed.
  Table is now 17 models; model ids kept stable where a successor exists so
  saved workloads and share links keep working. Groq's public pricing page
  no longer lists per-token prices in readable form, so last published
  prices are kept and still flagged in PRICING_SOURCES.md.
- Example-workload presets (support chatbot, document pipeline, code
  assistant) so a first-time visitor sees a real report in one click.
- Input sanitisation (lib/workload.ts): stored/form values are clamped
  (NaN, negatives, shares >100%) and a line referencing a removed model
  falls back instead of crashing the engine. Add-line capped at 10.
- In-page price list (all 17 models: input/cached/output/batch) so the
  numbers behind a report are inspectable without opening the repo.
- Accessibility/UX polish: visible keyboard focus, aria-live status and
  results summary, zero-workload empty state, remove-line clears its
  AI-guessed badges.
- 5 new tests (28 total): sanitisation, presets, pricing sanity with the
  re-verified values pinned. Tests, typecheck, lint and production build
  pass; production smoke test verified home page and report rendering.

Learned:
- Forcing 3-models-per-provider symmetry would have kept a retired model
  in the table; accuracy beats symmetry, and the UI now reads the count
  from the data instead of hardcoding it.
- Removing a model is a breaking change for saved state: sanitisation has
  to ship in the same commit as the removal.

Stuck on:
- Groq per-token prices could not be re-verified from the official page
  fetched today; flagged honestly rather than silently trusted.
- Live deploy still needs a Vercel/Netlify account and an LLM API key.

Tomorrow:
- Final pricing check of OpenAI/Anthropic/Google rows.
- Submission assets: screenshots, README live-URL slot once deployed.
- User-interview file status check (real conversations only).

## Day 5 — 2026-12-22

Hours worked: 2

Shipped today:
- Final pricing re-verification (OpenAI/Anthropic/Google). OpenAI prices
  unchanged (GPT-4o $2.50/$10, GPT-4o mini $0.15/$0.60, GPT-4.1 nano
  $0.10/$0.40). Anthropic's Opus 4.1 / Sonnet 4.5 are retired on the
  Claude API, replaced with the current line-up: Opus 5.5 $4/$20,
  Sonnet 5.5 $2/$10, Haiku 5.5 $0.10/$0.50 (prompts up to 100k tokens;
  the over-100k rate is documented). Google rerouted Gemini 2.5 Pro/Flash
  on 2026-12-01 to Gemini 3.8 Flash ($0.75/$3.75 introductory, doubles
  2027-01-01) and 3.5 Flash-Lite ($0.30/$2.50), billed at the new rates —
  table now shows what is actually billed. Model ids kept stable so saved
  workloads and share links keep working. Where a saving could not be
  sourced (3.8 Flash cache/batch), it is modelled as none rather than
  guessed. PRICING_SOURCES.md and MODEL_TIERS.md updated.
- SUBMISSION.md: exact checklist for the 24 Dec deadline — what is done,
  what is left (live deploy + URL in README, LLM key in host env,
  screenshots, user interviews, private-window check).
- USER_INTERVIEWS.md template (empty on purpose: real conversations only).
- Engine test expectation updated to Opus 5.5 pricing; pricing sanity
  test now pins the re-verified Anthropic/Google/OpenAI rows.
  28 tests, typecheck, lint and production build pass; production smoke
  test verified home page (200, new model names rendered) and /api/health.

Learned:
- A pricing table rots in weeks, not months: two of three providers had
  retired or rerouted the exact rows compiled four days earlier. The
  re-verification pass is not polish, it is correctness.
- Introductory prices (3.8 Flash) need an expiry note in the source file,
  or the table silently becomes wrong on a known date.

Stuck on:
- Live deploy still needs a Vercel/Netlify account and an LLM API key.
- User interviews still need Omkar's 3 real conversations.

Tomorrow (Day 6, 23 Dec):
- Submission-readiness check against the assignment requirements.
- Screenshots/README live-URL slot if deploy account exists by then.
- Final docs pass; submit 23/24 Dec (never late).

## Day 6 — 2026-12-23

Hours worked: not separately tracked — a finalisation session (docs,
status updates, verification runs), no new product features.

Shipped today:
- Submission-readiness check against the assignment's required root files.
  Six were missing and are now written, truthfully and specific to this
  codebase: RETRO.md (what worked/didn't over the 6 days, from this log and
  DEVLOG.md), GTM.md (pre-launch plan; no users or revenue claimed),
  UNIT_ECONOMICS.md (cost model from the actual architecture — no database,
  intake LLM capped at $5/day, free-tier hosting; assumptions labelled),
  LANDING_COPY.md (the landing/report/email copy exactly as shipped in the
  components), METRICS.md (funnel definitions and current status: not
  deployed, no analytics, no data — nothing invented), and
  CUSTOMER_CONVERSATIONS.md (honest status: 0 of 3 real conversations done,
  still pending; questions and recording template; no fabricated entries,
  pointing to USER_INTERVIEWS.md).
- README status updated to Day 6; SUBMISSION.md checklist updated with the
  remaining blockers and the Netlify deploy route.
- Verification run: npm test, npm run typecheck, npm run lint and
  npm run build (results recorded in the Day 6 commit / SUBMISSION.md).
- Commits now span six distinct days (18–23 Dec).

Learned:
- The required-docs list is a useful audit: writing METRICS.md and
  CUSTOMER_CONVERSATIONS.md forced the two weakest parts of the submission
  (no deployment data, no conversations) to be stated plainly instead of
  glossed over.
- Deploy and customer conversations were both left too late; both needed
  accounts/people, not code, so they should have started on Day 1 in
  parallel with the build (see RETRO.md).

Stuck on:
- Live deploy: Vercel account is stuck in review, so deployment goes via
  Netlify next; a fresh LLM API key must go in host env vars only (any key
  previously pasted in chat must be revoked and never used).
- Screenshots can only be taken after deploy.
- User interviews still need Omkar's 3 real conversations — never fabricated.

Next:
- Deploy on Netlify, add live URL + screenshots to README, run the
  DEPLOY.md smoke list, private-window check of live URL + share link.
- Fill USER_INTERVIEWS.md from the 3 real conversations.
- Show Omkar the final submission and submit only on his yes, by
  24 Dec 23:59 IST at the latest (late submissions are not reviewed).
