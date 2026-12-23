# Go-to-market plan

Status as of 23 Dec 2026: **pre-launch.** Meterline is not deployed to a
public URL yet, has no users, no waitlist, no revenue, and no completed
customer conversations. Everything below is a plan to validate, not a
report of results. Numbers that appear are targets or thresholds already
encoded in the product, labelled as such.

## Who it is for

Teams already paying LLM API bills who suspect they are overpaying but have
never priced the alternatives lever by lever:

- **Primary:** indie hackers, small startups, and product teams running a
  chatbot, RAG feature, classification/extraction pipeline, or code
  assistant on a frontier model by default. Their bill is large enough to
  notice (roughly $200+/month) and nobody owns cost optimisation full-time.
- **Secondary:** agencies and consultants building LLM features for clients,
  who need a shareable, defensible savings report to justify a model switch.
- **Not the audience (yet):** enterprises with negotiated contracts and
  dedicated FinOps — list-price maths and a 20% committed-capacity
  assumption do not describe their bills; and hobbyists spending under
  ~$50/month, whom the product itself tells are already efficient.

## The wedge

A free, no-login report that takes under a minute: describe the workload in
plain English (or fill the form / start from a preset), get current spend,
optimised spend, and a lever-by-lever breakdown (cheaper model, prompt
caching, batch pricing, routing, committed capacity) whose bars sum exactly
to the total. The differentiators to lead with:

1. **Auditable maths.** Deterministic engine, published price list in-page,
   assumptions stated in the UI. No LLM-estimated savings.
2. **Shareable report links.** The report is a URL with an OG preview
   showing the headline saving — built to be forwarded to a manager or
   client, which is also the main viral loop.
3. **Honest tails.** Under $50/month potential saving, the product says so
   and offers price-drop alerts instead of a sales pitch. That honesty is
   the brand.

## Monetisation hypothesis (unvalidated)

No pricing is set and nothing is being sold today. The product already
segments captured emails by computed saving, which defines the hypothesis
to test:

- **Over $1,000/month saving → implementation call.** Hypothesis: a paid
  implementation/audit offer (flat fee or a share of first-year savings)
  converts when the saving dwarfs the fee. This is the only segment where
  a sales conversation makes sense.
- **$50–$1,000/month → report copy + price-change notes.** Hypothesis: a
  low-priced monitoring/alert subscription later, once price tracking is
  automated; today it is an email list, nothing more.
- **Under $50/month → price-drop alerts only.** No offer; keep trust and
  an audience for when their usage grows.

Unit costs behind this are in [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md); the
funnel definitions are in [METRICS.md](METRICS.md).

## Launch sequence (after deploy)

1. **Validate before broadcasting.** Complete 3 real conversations with
   people who pay for LLM APIs (see
   [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md)); fix anything
   they flag as untrustworthy (quality tiers, routing assumption) before
   driving traffic.
2. **Seed with report links, not ads.** Post the tool where builders
   already discuss LLM bills (Indie Hackers, relevant subreddits/Discord
   communities, X/LinkedIn build-in-public posts), each post showing a
   real preset report link so the OG preview carries the saving number.
   No paid acquisition until the free funnel converts measurably.
3. **Price-change content.** Provider price changes are the natural news
   hook: when a provider cuts prices or retires a model, publish the
   before/after for common workloads with a share link. This doubles as
   the pricing-table maintenance routine.
4. **Founder-led implementation calls.** For the >$1,000/month segment,
   offer the call personally and learn what implementation actually
   involves before productising or pricing it.

## What success looks like (targets, not results)

- First 30 days after deploy: 100 completed reports, 20 shared report
  links opened by someone other than the creator, 10 captured emails, and
  at least 1 implementation call booked from the >$1,000/month segment.
- Kill/pivot signal: if reports are completed but nobody shares a link or
  leaves an email, the report is a calculator, not a product — revisit the
  offer before adding features.
- Guardrail metrics: intake fallback rate and daily-cap hits (cost/abuse),
  and the share of reports in the honest <$50/month tail (audience fit).

## Risks and honest constraints

- **Trust:** savings claims live or die on pricing accuracy; the table is
  static in code and one provider (Groq) is flagged unverified. Stale
  prices are an existential bug, not a cosmetic one.
- **No moat yet:** the engine is straightforward; defensibility would have
  to come from pricing-data freshness, distribution, and implementation
  know-how.
- **Platform dependence:** providers keep cutting prices and adding their
  own cost dashboards; the report must stay more useful than the bill page.
- **Capacity:** this is a one-person side project next to coursework;
  implementation calls do not scale until the playbook is written down.
