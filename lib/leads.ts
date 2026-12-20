/**
 * Email capture logic (pure, tested). The segment is decided by the
 * computed monthly saving, and the copy stays honest in both tails:
 * big savers get an implementation-call offer, small savers are told
 * plainly that their stack is already efficient and offered price-drop
 * alerts instead of a sales pitch.
 */

export type LeadSegment = "implementation-call" | "report-copy" | "price-alerts";

export function segmentForSaving(monthlySavingUsd: number): LeadSegment {
  if (monthlySavingUsd > 1000) return "implementation-call";
  if (monthlySavingUsd < 50) return "price-alerts";
  return "report-copy";
}

export const SEGMENT_COPY: Record<
  LeadSegment,
  { heading: string; body: string; button: string; done: string }
> = {
  "implementation-call": {
    heading: "Want us to implement this with you?",
    body: "Your potential saving is over $1,000/month. Leave your email and we will reach out to book a short implementation call.",
    button: "Book my implementation call",
    done: "Thanks — we will email you to book the implementation call.",
  },
  "report-copy": {
    heading: "Email me this report",
    body: "Leave your email and we will send a copy of this report plus a note when prices for your stack change.",
    button: "Email me the report",
    done: "Thanks — your report copy is on its way.",
  },
  "price-alerts": {
    heading: "Honestly, your stack is already efficient",
    body: "Your potential saving is under $50/month, so there is nothing to sell you today. Leave your email for price-drop alerts if that changes.",
    button: "Alert me on price drops",
    done: "Thanks — we will only email you if prices for your stack drop.",
  },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normaliseEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const email = raw.trim().toLowerCase();
  if (email.length === 0 || email.length > 254 || !EMAIL_RE.test(email)) return null;
  return email;
}
