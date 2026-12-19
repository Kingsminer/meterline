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
