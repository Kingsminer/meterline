# Submission checklist — Credex Meterline (deadline 24 Dec 2026, 23:59 IST)

Late submissions are not reviewed. Submit on 23 Dec if possible, 24 Dec latest.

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
- [x] Tests, typecheck, lint, production build green (see TESTS.md)
- [x] Commits on 5+ distinct days (18–22 Dec; Day 6 on 23 Dec)
- [x] Docs: README, ARCHITECTURE, BUILD_LOG, DEVLOG, PROMPTS,
      PRICING_SOURCES, MODEL_TIERS, DEPLOY

## Still needed before submitting
- [ ] Live deploy (Vercel/Netlify account) → put the live URL in README
      ("Live URL" line) and in the submission form; run DEPLOY.md smoke list
- [ ] LLM API key in host env vars so plain-English intake works live
      (app works without it via manual form, but intake is a headline feature)
- [ ] Screenshots/demo in README (after deploy)
- [ ] USER_INTERVIEWS.md filled from 3 real conversations (never fabricated)
- [ ] Final check: open live URL + a share link in a private window

## Submission form needs
- GitHub repo: https://github.com/Kingsminer/meterline
- Live URL: _pending deploy_
- Anything else the form asks, answered from BUILD_LOG.md / DEVLOG.md
