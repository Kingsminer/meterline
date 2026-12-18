# Prompts

## Plain-English intake (lands Day 2 — stub)

The only LLM feature. A visitor describes their workload in their own words;
the model returns structured workload lines as JSON, validated in code
against the schema below before anything is calculated. Extracted fields are
shown for review/edit, inferred values marked. On LLM failure, timeout or
invalid output, the UI falls back to the manual form with a clear message —
the tool works fully with AI off.

Planned output schema (one object per workload line):

```json
{
  "lines": [
    {
      "provider": "string (enum of known providers)",
      "modelId": "string (must exist in lib/pricing.ts)",
      "requestsPerMonth": "number > 0",
      "avgInputTokens": "number > 0",
      "avgOutputTokens": "number > 0",
      "taskType": "chat | classification | summarisation | code | rag | agentic",
      "quality": "frontier | good | cheapest",
      "repeatedPrefixShare": "number 0..1",
      "batchableShare": "number 0..1",
      "inferredFields": ["names of fields the model guessed"]
    }
  ]
}
```

Full prompt text, rationale, and what was tried/failed will be recorded here
on Day 2 when the feature ships. Cost calculation and recommendations are
deterministic code (lib/engine.ts), never LLM output.
