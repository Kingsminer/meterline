# Landing copy (as shipped)

This is the actual copy in the app as of Day 6 (23 Dec 2026), copied from
`app/layout.tsx`, `app/page.tsx`, `components/EmailCapture.tsx`,
`lib/leads.ts`, `lib/workload.ts`, and `app/r/[code]/page.tsx`. Dynamic
values are shown in `{braces}`. If the UI copy changes, update this file in
the same commit.

## Page metadata (`app/layout.tsx`)

- Title: **Meterline — LLM Cost Optimizer**
- Description: "Describe your LLM workload and see what you could save with
  cheaper models, prompt caching, batch pricing and routing. Free, no
  login."

## Hero (`app/page.tsx`)

- Eyebrow: `METERLINE`
- H1: **Your LLM bill is probably 40% too high.**
- Subhead: "Add your workload below. We price it against {17} models from
  6 providers and show exactly what cheaper models, prompt caching, batch
  pricing and routing would save you. Free, no login, nothing stored on a
  server yet."

(The model count is rendered from the pricing data, `MODELS.length`, so it
cannot drift from the table.)

## Example workloads

- Prompt: "No numbers handy? Start from an example, then edit:"
- Preset buttons (`lib/workload.ts`):
  - **Support chatbot** — "High-volume chat on a frontier model, mostly the
    same system prompt."
  - **Document pipeline** — "Nightly summarisation + classification that can
    wait for batch pricing."
  - **Code assistant** — "Frontier quality must stay; savings have to come
    from pricing levers."

## Plain-English intake

- Heading: **Describe it in plain English**
- Example: "Example: "We run a support chatbot on GPT-4o, about 10,000
  chats a day, roughly 2,500 input and 400 output tokens each. Most of the
  input is the same system prompt. Quality has to stay high, and nothing
  can wait.""
- Label: "Your workload, in your own words"
- Placeholder: "Model, volume, token counts, task, quality needs…"
- Button: **Fill the form for me** (while running: "Reading…")
- Trust line: "AI only fills the form — all pricing maths is deterministic
  code you can audit."
- Success: "Workload lines filled in below — review and edit them before
  trusting the numbers. Fields the AI had to guess are marked."
- Failure fallback: "AI intake could not process that. The manual form
  below still works." / "AI intake is unreachable right now. The manual
  form below still works."
- AI-guessed badge: "AI guessed: {fields} — please check"

## Workload form

- Line heading: "Workload line {n}" · remove action: "Remove"
- Fields: "Current model", "Requests / month", "Task type", "Avg input
  tokens", "Avg output tokens", "Quality requirement", "Repeated-prefix
  share %", "Can wait 24h (batch) %"
- Task options: Chat · Classification / extraction · Summarisation · Code
  generation · RAG / Q&A · Agentic / multi-step
- Quality options: "Must stay frontier" · "Good enough is fine" ·
  "Cheapest that works"
- Add line: "+ Add workload line" (at the cap: "+ Add workload line
  (max 10)")

## Results

- Empty state: "Add requests and token counts above — or pick an example
  workload — and your current spend, optimised spend and saving will appear
  here."
- Headline cards: "Current spend {$/mo}" · "Optimised spend {$/mo}" ·
  "Annual saving {$/yr}"
- Lever chart heading: **Where the saving comes from**
- Lever labels: "Cheaper model" · "Prompt caching" · "Batch pricing" ·
  "Routing simple requests" · "Committed capacity (20%)"
- Chart footnote: "Levers apply in order to the remaining cost, so the bars
  sum exactly to the total saving — nothing is double-counted."
- Per-line summary: "{current model} → {recommended model}: {$/mo} →
  {$/mo}", followed by the engine's reason, lever chips
  ("{lever}: −{$}/mo"), and "Top alternatives: {model} {$/mo} · …"
- Share button: **Copy shareable report link**
- Share confirmation: "Shareable report link copied — anyone with it sees
  this report."
- Assumptions footnote: "Assumptions, stated plainly: levers apply in order
  downgrade → caching → batch → routing → committed capacity, each on the
  remaining cost, so nothing is double-counted. Routing assumes 30% of
  requests are simple enough for a small model. Committed capacity is a
  flat 20% off list (Meterline discount assumption). Cache-write cost is
  excluded (prefix assumed already cached). Prices are list prices re-verified
  21–22 Dec 2026 (Groq flagged in PRICING_SOURCES.md) — sources in
  PRICING_SOURCES.md in the repo."
- Price list disclosure: "The price list behind these numbers ({17} models,
  USD per 1M tokens)" with columns Model / Input / Cached input / Output /
  Batch, and the note: "DeepSeek prices are peak-hour list prices (off-peak
  is half), so savings are never overstated. Full sources:
  PRICING_SOURCES.md in the repo."

## Email capture (segmented by computed saving, `lib/leads.ts`)

Common footer: "One email about this report. No spam, no sharing your
address." Placeholder: "you@company.com".

**Saving over $1,000/month — implementation call**

- Heading: "Want us to implement this with you?"
- Body: "Your potential saving is over $1,000/month. Leave your email and
  we will reach out to book a short implementation call."
- Button: "Book my implementation call"
- Done: "Thanks — we will email you to book the implementation call."

**Saving $50–$1,000/month — report copy**

- Heading: "Email me this report"
- Body: "Leave your email and we will send a copy of this report plus a
  note when prices for your stack change."
- Button: "Email me the report"
- Done: "Thanks — your report copy is on its way."

**Saving under $50/month — honest tail**

- Heading: "Honestly, your stack is already efficient"
- Body: "Your potential saving is under $50/month, so there is nothing to
  sell you today. Leave your email for price-drop alerts if that changes."
- Button: "Alert me on price drops"
- Done: "Thanks — we will only email you if prices for your stack drop."

## Shared report page (`app/r/[code]/page.tsx`)

- Eyebrow: `METERLINE REPORT`
- H1: **You could save {$}/month**
- Subhead: "Shared report — the numbers below are recomputed from the
  workload in this link, with the same deterministic engine as the home
  page."
- Same headline cards, lever chart, per-line summaries, and email capture
  as the home page.
- Call to action: "Run your own workload →"
- Assumptions footnote: "Assumptions: levers apply in order downgrade →
  caching → batch → routing → committed capacity, each on the remaining
  cost, so nothing is double-counted. Routing assumes 30% simple requests;
  committed capacity is a flat 20% off list; cache-write cost is excluded.
  List prices re-verified 21–22 Dec 2026."
- Metadata/OG title: "Meterline report: save {$}/month on LLM costs";
  description: "Current spend {$/mo}, optimised {$/mo} — {$/year} potential
  saving, lever by lever."
- Broken link: H1 "This report link does not work", the decode error, and
  button "Run your own numbers".

## Copy principles (why it reads this way)

- One claim per line, numbers before adjectives; the hero's "40%" is a
  hook, and the report immediately replaces it with the user's own maths.
- Assumptions are printed next to the numbers, not buried in a FAQ.
- The honest <$50/month state is copy, not an error: telling efficient
  stacks they are efficient is the trust mechanism the whole funnel
  depends on.
