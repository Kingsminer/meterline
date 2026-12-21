# Prompts

## Plain-English intake (shipped Day 2, 2026-12-19)

The only LLM feature. A visitor describes their workload in their own words;
the model returns structured workload lines as JSON, validated in code
(`lib/intake.ts`) before anything is calculated. Extracted lines fill the
same editable form as manual entry; fields the model guessed are listed in
`inferredFields` and badged in the UI ("AI guessed: … — please check")
until the user edits them. On LLM failure, timeout, invalid output, rate
limit or daily-cap exhaustion, the API returns `{ fallback: true }` and the
UI keeps the manual form usable — the tool works fully with AI off.

Cost calculation and recommendations are deterministic code
(`lib/engine.ts`), never LLM output. The prompt explicitly forbids the
model from outputting prices or savings.

### System prompt (built in `lib/intake.ts`, model catalogue injected)

```text
You extract structured LLM workload data from a user's plain-English description.
Reply with JSON only, no markdown, in exactly this shape:
{"lines":[{"modelId":string,"requestsPerMonth":number,"avgInputTokens":number,
"avgOutputTokens":number,"taskType":"chat|classification|summarisation|code|rag|agentic",
"quality":"frontier|good|cheapest","repeatedPrefixShare":number 0..1,
"batchableShare":number 0..1,"inferredFields":[field names you guessed]}]}
modelId must be one of: <17 model ids with provider + name, from lib/pricing.ts>.
Rules: one line per distinct workload the user describes (max 10).
Convert daily/weekly volumes to requestsPerMonth (daily x30, weekly x4.33).
If the user gives total monthly tokens instead of per-request tokens, divide by requests.
repeatedPrefixShare is the share of input that is the same system prompt / context every call.
batchableShare is the share that could wait up to 24 hours.
When a value is not stated, use a conservative typical value and list that field in inferredFields.
quality: frontier only if the user says quality must not drop; cheapest only if they say cost matters most; otherwise good.
Never invent a workload the user did not describe. Never output prices or savings.
```

User message: the visitor's text, verbatim (10–4,000 chars, enforced
server-side). Call settings: temperature 0, `response_format: json_object`,
max 1,200 output tokens, 20s timeout, any OpenAI-compatible endpoint
(`LLM_BASE_URL` / `LLM_MODEL`, default `gpt-4o-mini`).

### Why this shape

- **Extraction only, no maths.** Money numbers from an LLM are unauditable;
  structured fields into a tested engine are not.
- **Catalogue injected from `lib/pricing.ts`** so the prompt can never drift
  from the pricing table; validation still rejects unknown model ids.
- **`inferredFields` is part of the schema**, so guesses are visible in the
  UI instead of silently becoming "facts" in a savings report.
- **Whole-payload rejection.** One invalid line rejects everything and falls
  back to the manual form; partial maths on half-guessed input would
  produce a confident-looking but wrong number.
- **Conservative defaults + quality guardrails** in the prompt (frontier /
  cheapest only on explicit user wording) bias errors toward understating
  savings, not inflating them.

### Cost / abuse bounds (`lib/intake-guard.ts`, `app/api/intake/route.ts`)

- API key server-side only; input length capped at 4,000 chars.
- Per-IP rate limit: 5 intake calls per 10 minutes.
- Hard daily spend cap (default $5): each call reserves its worst-case
  estimated cost (full output budget at configured prices) *before* the
  provider is contacted, and the reservation is kept on failure — the cap
  can stop intake early, never late. In-memory per instance (MVP
  trade-off; shared store is the scale path, see ARCHITECTURE.md).

### Tried / not yet tried

- No live-provider tuning yet: no API key was available on Day 2, so the
  prompt is validated by unit tests against the schema (valid, fenced,
  malformed, out-of-range, unknown-model payloads) and the route's
  fallback paths, not by live model outputs. First live check happens when
  a key is configured at deploy time; prompt tweaks from that check will be
  recorded here.
