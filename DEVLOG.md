# Devlog

## 2026-12-18 — Day 1

Started the 6-day Meterline build. Scaffolded Next.js/TypeScript/Tailwind,
built the pricing table (18 models, 6 providers) and the deterministic cost
engine with sequential levers, wrote 8 passing engine tests, and shipped a
landing page with a persistent multi-line workload form and live results.
Build and typecheck pass. Tomorrow: plain-English AI intake with schema
validation and a hard daily spend cap.

## 2026-12-19 — Day 2

Shipped plain-English intake: describe your workload in your own words and
the form fills itself. The LLM only extracts structure — output is
validated against a strict schema in code, AI-guessed fields are badged
for review, and all money maths stays in the deterministic engine.
Per-IP rate limiting plus a hard $5/day spend cap (worst-case cost
reserved before each call) bound abuse; every failure falls back to the
manual form. Also added the lever-contribution chart. 18 tests passing,
production build green. No API key yet, so live prompt tuning waits for
deploy. Tomorrow: shareable report links, email capture, deploy prep.

## 2026-12-20 — Day 3

Shareable reports are live in code: copy a link and anyone opening it sees
the same report, recomputed server-side from the workload encoded in the
URL — no database, no expiry, and link previews show the headline saving
via a dynamic OG image. Email capture now segments honestly by computed
saving: big savers get an implementation-call offer, small savers are told
their stack is already efficient and offered price-drop alerts. Deploy
guide and a health endpoint are ready so going live is a few clicks once
hosting and an LLM key exist. 23 tests passing, production build green.
Tomorrow: pricing re-verification and polish.

## 2026-12-21 — Day 4

Pricing honesty day: re-checked the three flagged providers against their
official pages and found two line-ups had changed. Mistral is now Large 4 /
Magistral Medium / Small 4 with batch 50% confirmed; DeepSeek sells two
models with peak/off-peak pricing, so Meterline uses peak prices and dropped
the retired entries (17 models total). Groq's page no longer lists per-token
prices, so those stay flagged. Also shipped one-click example workloads, an
in-page price list, input sanitisation so old saved workloads cannot crash
the app after a model removal, and accessibility polish. 28 tests passing,
production build green. Tomorrow: final checks and submission assets.

## 2026-12-22 — Day 5

Final pricing check day, and it mattered: OpenAI was unchanged, but
Anthropic had retired Opus 4.1 / Sonnet 4.5 (now Opus/Sonnet/Haiku 5.5,
much cheaper) and Google had rerouted Gemini 2.5 Pro/Flash to 3.8 Flash /
3.5 Flash-Lite on 1 December, billed at the new rates. The table now shows
what users are actually billed, with ids kept stable so saved workloads and
share links still work, and unsourced savings modelled as none instead of
guessed. Also added a submission checklist for the 24 December deadline and
the (still empty, real-conversations-only) user-interview file. 28 tests
passing, production build green. Tomorrow: final readiness check and
submission prep.

## 2026-12-23 — Day 6

Finalisation day. Checked the repo against the assignment's required files
and wrote the six that were missing: a retrospective of the 6 days, a
go-to-market plan, unit economics from the actual architecture (no
database, intake capped at $5/day, free-tier hosting), the landing copy
exactly as shipped, metrics definitions, and the customer-conversations
file. The honest parts: Meterline is not deployed yet, has no users or
revenue, and 0 of the 3 real customer conversations are done — those files
say so plainly rather than inventing numbers, and USER_INTERVIEWS.md stays
empty until real conversations happen. README, build log and the
submission checklist are updated to Day 6, and tests, typecheck, lint and
the production build were re-run for the final commit. Remaining before
the 24 December deadline: deploy via Netlify (the Vercel account is stuck
in review) with a fresh LLM key in host env vars only, screenshots after
deploy, the 3 interviews, and a private-window check — then submit, only
after a final review.
