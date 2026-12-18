# Pricing sources

All prices are published list prices in USD per 1M tokens, compiled 2026-12-18.
**Honesty note:** this table was compiled from the providers' published pricing
pages below; model line-ups change fast, so every price will be re-verified
against the live page before submission (Day 5 task) and any correction noted
in BUILD_LOG.md. Entries marked ⚠️ are the least certain today.

| Provider | Source (official pricing page) | Models in table | Cache pricing | Batch |
|---|---|---|---|---|
| OpenAI | https://openai.com/api/pricing/ | GPT-4o $2.50/$10, GPT-4o mini $0.15/$0.60, GPT-4.1 nano $0.10/$0.40 | Cached input 50% off (4o, 4o mini), 75% off (4.1 nano) | 50% off |
| Anthropic | https://www.anthropic.com/pricing | Opus 4.1 $15/$75, Sonnet 4.5 $3/$15, Haiku 4.5 $1/$5 | Read = 10% of input; write = 125% of input (5-min TTL) | 50% off |
| Google | https://ai.google.dev/gemini-api/docs/pricing | Gemini 2.5 Pro $1.25/$10 (≤200k context), Flash $0.30/$2.50, Flash-Lite $0.10/$0.40 | Cached input ≈10% of input (storage billed separately, excluded) | 50% off |
| Mistral | https://mistral.ai/pricing | Large $2/$6 ⚠️, Medium $0.40/$2 ⚠️, Small $0.10/$0.30 | No published prompt-cache price used | 50% off ⚠️ |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing | R1 $0.55/$2.19, V3 $0.27/$1.10, V2 Lite $0.14/$0.28 ⚠️ | Cache-hit input: R1 $0.14, V3 $0.07 | No batch API discount used |
| Groq (open-weight Llama) | https://groq.com/pricing | Llama 3.3 70B $0.59/$0.79, Llama 4 Scout $0.11/$0.34, Llama 3.1 8B $0.05/$0.08 | No published prompt-cache price used | 50% off ⚠️ |

Notes / judgment calls:

- Gemini 2.5 Pro has a higher tier above 200k input tokens; the ≤200k price is
  used and stated. Workloads averaging >200k input tokens will be under-priced.
- Gemini context-cache storage ($/1M tokens/hour) is excluded; only the cached
  read price is modelled. Same for Anthropic cache-write: the engine assumes
  the repeated prefix is already written (see ARCHITECTURE.md).
- DeepSeek V2 Lite is a legacy model included so DeepSeek has a small tier;
  its price is the least certain in the table and it may be replaced by a
  current small model at re-verification.
- Mistral's current flagship/mid line-up and batch terms need re-checking;
  prices above are the long-published Large/Medium/Small list prices.
- "Committed capacity = 20% off" is not a provider price; it is the Meterline
  assumption stated in the brief, labelled as an assumption in the UI.
