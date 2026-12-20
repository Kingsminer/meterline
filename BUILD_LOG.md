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
