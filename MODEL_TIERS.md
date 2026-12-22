# Model quality tiers

The engine only recommends a model whose tier meets the user's quality bar:
"must stay frontier" → tier 3, "good enough is fine" → tier 2+,
"cheapest that works" → tier 1+. Code generation and agentic lines never drop
below tier 2 unless the user explicitly chose cheapest.

Tier placement is a judgment call backed by public leaderboards. Sources used
for placement (checked 2026-12-18; names updated at the 2026-12-21 and
2026-12-22 pricing re-verifications, tier judgment unchanged):

- LMArena leaderboard — https://lmarena.ai/leaderboard (overall chat quality)
- Artificial Analysis — https://artificialanalysis.ai/models (quality index + price)
- SWE-bench — https://www.swebench.com/ (code generation / agentic coding)
- Provider model docs: OpenAI https://platform.openai.com/docs/models,
  Anthropic https://docs.anthropic.com/en/docs/about-claude/models,
  Gemini https://ai.google.dev/gemini-api/docs/models,
  Mistral https://docs.mistral.ai/getting-started/models/,
  DeepSeek https://api-docs.deepseek.com/, Groq https://console.groq.com/docs/models

## Tier 3 — frontier

| Model | Why tier 3 |
|---|---|
| Claude Opus 5.5 | Anthropic's current flagship (Opus 4.1 retired); top-tier coding/agentic class. |
| Claude Sonnet 5.5 | Frontier-class coding/agentic model priced below Opus — judgment call to keep it tier 3, it is the model most teams actually run. |
| GPT-4o | OpenAI flagship-class multimodal model; strong LMArena placement. (Newer GPT-5-class models to be added at re-verification.) |
| Gemini 3.8 Flash | Google's current top Flash (serves former 2.5 Pro traffic since 2026-12-01) — judgment call: kept tier 3 as the successor row. |
| DeepSeek V4 Pro | DeepSeek's current flagship (successor to R1, whose reasoning benchmarks were frontier-class: https://arxiv.org/abs/2501.12948). Judgment call: kept tier 3. |

## Tier 2 — strong mid-tier

| Model | Why tier 2 |
|---|---|
| GPT-4o mini | Small but capable; provider positions it for classification/extraction/chat at scale. |
| Claude Haiku 5.5 | Anthropic's fast tier; near-Sonnet quality on many tasks per Anthropic docs. |
| Gemini 3.5 Flash-Lite | Serves former 2.5 Flash traffic since 2026-12-01 at the same price; mid-tier judgment kept. |
| Mistral Large 4 / Magistral Medium | Large is Mistral's flagship but trails frontier labs on LMArena — judgment call: tier 2, not 3. |
| DeepSeek V4.1 Flash | Current fast DeepSeek model (V3 lineage, https://arxiv.org/abs/2412.19437); strong price/quality, tier 2 judgment. |
| Llama 3.3 70B, Llama 4 Scout (Groq) | Open-weight; 70B-class quality, Scout is a MoE with strong price/quality on Artificial Analysis. |

## Tier 1 — small / cheap

GPT-4.1 nano, Gemini 2.5 Flash-Lite, Mistral Small 4, Llama 3.1 8B.
(DeepSeek V2 Lite was removed 2026-12-21: retired from the official page.) Suitable for classification, extraction, routing targets and
simple chat. Not recommended for code/agentic unless user picks cheapest.

## Per-task notes

- **Chat:** tier 2 is fine for most support/assistant workloads.
- **Classification/extraction:** tier 1 usually sufficient; structured output matters more than reasoning.
- **Summarisation:** tier 1–2; long-context price (Gemini) often dominates.
- **Code generation:** tier 2 minimum (SWE-bench gap between tiers is large).
- **RAG/Q&A:** tier 2; retrieval quality usually dominates model quality.
- **Agentic/multi-step:** tier 3 preferred; tier 2 only with "good enough" explicitly chosen.
