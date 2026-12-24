# Submission checklist — Credex Meterline (deadline 24 Dec 2026, 23:59 IST)

Late submissions are not reviewed. Submit on 23 Dec if possible, 24 Dec latest.
**Submit only on Omkar's yes**, after showing him the final submission.

## Done in code
- [x] Free, no-login web app: workload form (persistent), live results,
      lever-contribution chart, example presets, in-page price list
- [x] Deterministic cost engine: downgrade → caching → batch → routing →
      committed 20%, applied sequentially (no double-counting, tested)
- [x] Plain-English intake: strict schema validation, AI-guessed fields
      badged, per-IP rate limit, hard daily spend cap, manual fallback
- [x] Shareable report links (no database) with dynamic OG image
- [x] Email capture segmented by server-recomputed saving
- [x] Pricing: 17 models, 6 providers, all re-verified 2026-12-21/22
      (Groq flagged in PRICING_SOURCES.md)
- [x] Tests, typecheck, lint, production build re-run on Day 6 (23 Dec);
      see TESTS.md and the Day 6 commit
- [x] Commits on 6 distinct days (18–23 Dec; Day 6 finalisation commit
      23 Dec)
- [x] Required docs present: README, ARCHITECTURE, BUILD_LOG, DEVLOG,
      RETRO, TESTS, PRICING_SOURCES, MODEL_TIERS, PROMPTS, GTM,
      UNIT_ECONOMICS, CUSTOMER_CONVERSATIONS, LANDING_COPY, METRICS,
      .github/workflows/ci.yml (plus DEPLOY, SUBMISSION, USER_INTERVIEWS)

## Still needed before submitting (remaining blockers)
- [x] Live deploy via **Netlify**: https://meterline-omkar.netlify.app
      (in README; verified loading 24 Dec morning, HTTP 200)
- [ ] **Fresh** LLM API key in host env vars only, so plain-English intake
      works live (app works without it via the manual form, but intake is a
      headline feature). Any key previously pasted in chat must be
      revoked/rotated and never used; never commit a key to the repo
- [x] Screenshots in README (home/form + results, pushed 24 Dec, f9a5d16)
- [ ] USER_INTERVIEWS.md / CUSTOMER_CONVERSATIONS.md filled from 3 real
      conversations (still pending with Omkar; never fabricated)
- [x] Final check: live URL + share link verified loading without login (23-24 Dec)
- [ ] Show Omkar the final submission; submit only on his yes

## Submission form needs
- GitHub repo: https://github.com/Kingsminer/meterline
- Live URL: https://meterline-omkar.netlify.app
- Anything else the form asks, answered from BUILD_LOG.md / DEVLOG.md
