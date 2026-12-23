# Customer conversations

## Honest status (23 Dec 2026)

**No customer conversations have been completed or recorded yet.** The
brief asks for 3 real conversations with people who pay for LLM APIs; that
work is still pending with Omkar. This file deliberately contains no
interview entries, quotes, names, spend figures, or reactions — inventing
any of that would be fabrication.

The fill-in template for the 3 conversations is
[USER_INTERVIEWS.md](USER_INTERVIEWS.md). When a real conversation happens,
record it there (and summarise the outcome here), in the person's own
words where quoted.

## Why this is still open

The 6-day build prioritised shipping the product (engine, intake, share
links, pricing verification) and the conversations were not scheduled
early enough to run in parallel. That is recorded as the biggest gap in
[RETRO.md](RETRO.md): quality tiers, the 30% routing assumption, and the
implementation-call offer are all unvalidated until real bill-payers react
to a report for their own workload.

## Who counts as a valid conversation

- A real person (founder, indie hacker, engineer, agency builder) who
  currently pays for LLM API usage, or directly owns that bill.
- Not a friend role-playing, not a classmate guessing, not an AI-generated
  persona. If someone does not pay for APIs, their feedback can still be
  noted as usability feedback, but it does not count toward the 3.

## Questions to ask (15–20 minutes)

1. What are you building, and which models/providers do you pay for today?
2. Roughly what is the monthly bill, and how has it changed recently?
3. What hurts most about the bill — total size, unpredictability, a
   specific workload, not knowing if a cheaper model would be good enough?
4. Have you tried prompt caching, batch pricing, or routing simple
   requests to a smaller model? What stopped you, if not?
5. How do you decide a model is "good enough" for a task — evals, gut
   feel, user complaints?
6. (Show Meterline with their numbers, or the closest preset.) Does this
   report match your bill? Which lever do you trust least, and why?
7. If the report says you could save $X/month, what would you actually do
   next — implement it yourself, want help, or ignore it? What would help
   be worth to you?
8. What would make you share this report with a teammate or manager?
9. Anything about pricing/quality you know that this report gets wrong?

## Recording template (per conversation)

Copy into USER_INTERVIEWS.md and fill only from the actual conversation:

- Date:
- Person / role (name only with permission; role + company type is enough):
- Monthly AI spend and models used (their figures, marked approximate if
  they are):
- Main pain point:
- Already tried caching / batch / routing? Outcome:
- Reaction to Meterline's report for their workload:
- Quote (their words, verbatim where possible):
- What this changes in the product:

## What will be reported once done

- The 3 entries above, plus a short "what changed because of these
  conversations" section — including findings that contradict the current
  design (e.g. a quality tier they would never accept, a lever they do not
  believe). Negative findings are results too and will not be edited out.
