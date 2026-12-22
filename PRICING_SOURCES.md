# Pricing sources

All prices are published list prices in USD per 1M tokens, compiled 2026-12-18.
**Re-verification 2026-12-21 (Day 4):** Mistral and DeepSeek line-ups had
changed and were corrected; Groq's public pricing page no longer lists
per-token prices in readable form, so its last published prices are kept and
still flagged ⚠️.
**Re-verification 2026-12-22 (Day 5):** OpenAI prices are unchanged
(GPT-4o $2.50/$10, GPT-4o mini $0.15/$0.60, GPT-4.1 nano $0.10/$0.40).
Anthropic's Opus 4.1 / Sonnet 4.5 are retired on the Claude API — replaced
with the current Opus 5.5 / Sonnet 5.5 / Haiku 5.5 line-up. Google rerouted
Gemini 2.5 Pro/Flash on 2026-12-01 (see notes) — replaced with the models
actually billed. Model ids are kept stable throughout so saved workloads
and share links keep working; display names and prices are current.

| Provider | Source (official pricing page) | Models in table | Cache pricing | Batch |
|---|---|---|---|---|
| OpenAI | https://openai.com/api/pricing/ | GPT-4o $2.50/$10, GPT-4o mini $0.15/$0.60, GPT-4.1 nano $0.10/$0.40 | Cached input 50% off (4o, 4o mini), 75% off (4.1 nano) | 50% off |
| Anthropic | https://www.anthropic.com/pricing | Opus 5.5 $4/$20, Sonnet 5.5 $2/$10, Haiku 5.5 $0.10/$0.50 (prompts ≤100k tokens) | Cache read: Opus $0.20, Sonnet $0.10, Haiku $0.01; 5-min write = 125% of input | 50% off |
| Google | https://ai.google.dev/gemini-api/docs/pricing | Gemini 3.8 Flash $0.75/$3.75 (introductory, doubles 2027-01-01), 3.5 Flash-Lite $0.30/$2.50, 2.5 Flash-Lite $0.10/$0.40 | 3.5/2.5 Flash-Lite cached input $0.03/$0.01; 3.8 Flash cache not confirmed → modelled as none | 50% off (Flash-Lite rows); 3.8 Flash batch not confirmed → modelled as none |
| Mistral | https://docs.mistral.ai/inference/pricing | Large 4 $0.70/$2.10, Magistral Medium $2/$5, Small 4 $0.15/$0.60 | Large 4 cached input $0.07; Small 4 publishes none ("-") | 50% off (official pricing FAQ) |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing | V4 Pro $1.32/$3.96, V4.1 Flash $0.30/$1.20 (peak; off-peak is half) | Cache-hit input: Pro $0.044, Flash $0.006 (peak) | None published; off-peak hours are the discount |
| Groq (open-weight Llama) | https://groq.com/pricing | Llama 3.3 70B $0.59/$0.79, Llama 4 Scout $0.11/$0.34, Llama 3.1 8B $0.05/$0.08 ⚠️ last published; page no longer lists per-token prices (checked 2026-12-21) | No published prompt-cache price used | 50% off ⚠️ (secondary sources; not on official page fetched) |

Notes / judgment calls:

- Google reroute (2026-12-01): calls to `gemini-2.5-pro` are served by
  Gemini 3.8 Flash and `gemini-2.5-flash` by Gemini 3.5 Flash-Lite, billed
  at the new rates — so those are the rows in the table. 3.8 Flash's
  $0.75/$3.75 is introductory through 2026-12-31 and doubles to $1.50/$7.50
  on 2027-01-01; the table must be updated then. Gemini 2.5 Flash-Lite
  remains available as listed.
- Claude Haiku 5.5: a single request whose prompt exceeds 100,000 tokens is
  billed at $0.50/$2.50 for the whole request. The table uses the ≤100k
  price; very-long-prompt Haiku workloads will be under-priced.
- Gemini context-cache storage ($/1M tokens/hour) is excluded; only the cached
  read price is modelled. Same for Anthropic cache-write: the engine assumes
  the repeated prefix is already written (see ARCHITECTURE.md).
- DeepSeek's current API sells exactly two models (V4 Pro, V4.1 Flash) with
  peak/off-peak pricing. Peak prices are used so savings are never
  overstated; off-peak (half price, incl. weekends) is not modelled. The
  retired R1/V3/V2 Lite entries were removed/replaced 2026-12-21 — the table
  now has 17 models, not a forced 3-per-provider symmetry. Model ids for the
  two surviving DeepSeek and three Mistral rows were kept stable so saved
  workloads and share links keep working; display names are current.
- Mistral regional (EU/US) endpoints add 10%; the global price is used.
- "Committed capacity = 20% off" is not a provider price; it is the Meterline
  assumption stated in the brief, labelled as an assumption in the UI.
