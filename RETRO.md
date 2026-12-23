# Retrospective — 6-day build (18–23 Dec 2026)

Written on Day 6 (23 Dec 2026), before deployment and submission. Sources:
[BUILD_LOG.md](BUILD_LOG.md) and [DEVLOG.md](DEVLOG.md). This is a build
retrospective, not a market result: as of writing, Meterline has not been
deployed to a public URL and has no users, revenue, or completed customer
conversations to report.

## What shipped

- **Day 1 (18 Dec):** Next.js + TypeScript + Tailwind scaffold, pricing table
  (then 18 models / 6 providers), deterministic cost engine with sequential
  levers (downgrade → caching → batch → routing → committed 20%), landing
  page with persistent workload form and live results, 8 engine tests.
- **Day 2 (19 Dec):** Plain-English intake (LLM extracts structure only,
  strict schema validation, AI-guessed fields badged), per-IP rate limit
  (5 calls / 10 min), hard daily spend cap (default $5, worst-case cost
  reserved before each call), lever-contribution chart. 18 tests.
- **Day 3 (20 Dec):** Shareable report links with the workload encoded in
  the URL (no database, dynamic OG image), email capture segmented by
  server-recomputed saving, `/api/health`, deploy guide. 23 tests.
- **Day 4 (21 Dec):** Mistral/DeepSeek pricing re-verified against official
  pages (line-ups had changed; table corrected to 17 models), example
  presets, input sanitisation, in-page price list, accessibility polish.
  28 tests.
- **Day 5 (22 Dec):** OpenAI/Anthropic/Google pricing re-verified (retired
  and rerouted models replaced with the currently billed line-ups, ids kept
  stable), submission checklist, empty user-interview template. 28 tests.
- **Day 6 (23 Dec):** Finalisation — the remaining required docs (this file,
  GTM, UNIT_ECONOMICS, CUSTOMER_CONVERSATIONS, LANDING_COPY, METRICS),
  status updates across README/BUILD_LOG/DEVLOG/SUBMISSION, and a full
  test/typecheck/lint/build run. No new product features.

Commits landed on six distinct days (18–23 Dec), which was a requirement of
the brief, not just a habit.

## What worked

1. **Deterministic engine, LLM only for intake.** Keeping all money maths in
   pure, tested code (`lib/engine.ts`) made the core claim — savings that
   never double-count — provable by a single test, and made every later
   feature (share links, lead segmentation) a recomputation instead of a
   new source of truth.
2. **Sequential lever application.** Applying each lever to the running
   remainder is slightly conservative versus optimising lever order per
   line, but it is explainable in one sentence in the UI and the
   lever-contribution bars sum exactly to the total saving.
3. **No database.** Encoding the workload in the share URL removed hosting,
   migrations, and expiry from the critical path. The honest costs — anyone
   with the link sees the workload, no revocation — are stated in the UI.
4. **Pricing re-verification as a scheduled task, not polish.** Two of the
   first three providers checked had changed line-ups within days of the
   table being compiled, and on Day 5 Anthropic had retired the exact rows
   in the table while Google had rerouted Gemini 2.5 models to differently
   priced successors. Without Days 4–5 the product would have quoted
   savings against models nobody is billed for.
5. **Honest tails in lead capture.** Telling sub-$50/mo savers "your stack
   is already efficient" instead of pitching them is a deliberate trust
   choice, and segmenting server-side (never trusting a client-sent saving)
   keeps it ungameable.
6. **Guards before the LLM call, not after.** Reserving worst-case cost up
   front makes the $5/day cap a hard ceiling without billing webhooks;
   whole-payload rejection of invalid intake output avoids confident-looking
   wrong numbers from half-guessed lines.

## What did not work / is still open

1. **Deployment was left too late.** The code was deploy-ready on Day 3
   (DEPLOY.md, health endpoint), but no hosting account was secured then.
   The Vercel account is now stuck in review, so the live URL depends on a
   Netlify deploy that still has to happen. Lesson: deploy a hello-world on
   Day 1 and keep it green; account problems are cheapest when nothing
   depends on them.
2. **Customer conversations have not happened yet.** The brief asks for 3
   real conversations with people who pay for LLM APIs. As of Day 6 none
   are recorded ([CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md)).
   Building the whole product before talking to anyone means the quality
   tiers, the 30% routing assumption, and the implementation-call offer are
   all unvalidated. This is the biggest gap in the submission.
3. **Live LLM intake is untested against a real provider.** The prompt and
   schema are unit-tested, but no API key was configured during the build,
   so extraction quality on real descriptions is unknown until deploy.
4. **Groq prices could not be re-verified.** Groq's public pricing page no
   longer lists per-token prices in readable form; last published prices
   are kept and flagged in PRICING_SOURCES.md rather than silently trusted.
5. **Static pricing table rots.** Prices live in code, so every provider
   change needs a commit and a deploy. Introductory prices (e.g. Gemini 3.8
   Flash, doubling 2027-01-01) need expiry notes or the table silently
   becomes wrong on a known date.
6. **In-memory state.** Rate limit, spend cap, and lead storage are
   per-instance and reset on restart. Fine for a single-instance MVP, but
   the daily cap is only as hard as the instance count.
7. **Stated assumptions are still assumptions.** Routing assumes 30% simple
   requests, committed capacity is a flat 20%, and cache-write cost is
   excluded. All are labelled in the UI, but none has been checked against
   a real workload yet.

## What I would do differently

- Deploy on Day 1, even before the engine exists, and put the live URL in
  the README from the start.
- Book the 3 customer conversations on Day 1 and run them mid-build, so
  findings can still change the product (especially quality tiers and which
  lever users actually trust).
- Configure a real LLM key on Day 2 and tune the intake prompt against live
  output instead of only against the schema.
- Treat pricing as data with an expiry date from the start: a
  `verifiedOn` / `expiresOn` field per row, and a failing test when a row
  goes stale.

## Next steps after submission

1. Deploy (Netlify while Vercel is in review), add a fresh LLM key in host
   env vars only, run the DEPLOY.md smoke list, add screenshots.
2. Complete the 3 real customer conversations and record them honestly,
   including anything that contradicts the current design.
3. Add basic analytics so METRICS.md can report real funnel numbers instead
   of definitions.
4. Move pricing to a versioned data source with stale-row checks; move
   intake guards and leads to a shared store.
