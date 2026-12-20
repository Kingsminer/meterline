# Deploy guide

Meterline is a standard Next.js app: any Node host works, no database is
required for the current feature set (shareable reports encode the workload
in the URL; email capture forwards to a webhook when configured).

## Option A — Vercel (recommended)

1. Create a free account at vercel.com and connect the GitHub repo
   `Kingsminer/meterline` (Import Project → framework preset: Next.js).
2. Add environment variables (Settings → Environment Variables):
   - `LLM_API_KEY` — enables plain-English intake (any OpenAI-compatible
     provider; free tiers such as Groq work via `LLM_BASE_URL` + `LLM_MODEL`).
   - `LLM_BASE_URL`, `LLM_MODEL`, `LLM_DAILY_SPEND_CAP_USD` — optional, see
     `.env.example`.
   - `LEAD_WEBHOOK_URL` — optional; where captured emails are forwarded
     (form backend / CRM / spreadsheet webhook). Without it, leads are kept
     in memory only and reset on restart.
3. Deploy. Every push to `main` redeploys automatically.
4. Smoke-check the live URL: home page loads, `/api/health` returns
   `{"ok":true,...}`, a copied share link opens `/r/v1.…`, and the report
   link preview shows the OG image with the saving.

## Option B — Netlify

1. Create a free account at netlify.com → Add new site → Import from GitHub.
2. Build command `npm run build` (the Next.js runtime plugin is auto-detected).
3. Same environment variables as above, then deploy and smoke-check.

## Notes

- Never commit real keys; `.env.example` documents names only.
- Without `LLM_API_KEY` the site still works fully: intake shows a fallback
  message and the manual form does the same maths.
- The intake rate limit / daily spend cap and the in-memory lead store are
  per-instance; a shared store is the scale path (ARCHITECTURE.md).
