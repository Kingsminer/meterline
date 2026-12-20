import { NextResponse } from "next/server";
import { analyse } from "@/lib/engine";
import { normaliseEmail, segmentForSaving, SEGMENT_COPY } from "@/lib/leads";
import { decodeShareCode } from "@/lib/share";

/**
 * Email capture. The saving (and therefore the segment) is recomputed
 * server-side from the share code, never trusted from the client.
 *
 * Storage: if LEAD_WEBHOOK_URL is set, the lead is forwarded there
 * (form backend / CRM / spreadsheet webhook). Without it, leads are kept
 * in an in-memory store so the flow works end to end in preview; that
 * store resets on restart, so production must set the webhook or swap in
 * a database behind this route (see ARCHITECTURE.md / DEPLOY.md).
 */

interface Lead {
  email: string;
  segment: string;
  monthlySavingUsd: number;
  shareCode: string | null;
  createdAt: string;
}

const memoryLeads = new Map<string, Lead>();

export async function POST(request: Request) {
  let body: { email?: unknown; shareCode?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const email = normaliseEmail(body.email);
  if (!email) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  let monthlySavingUsd = 0;
  let shareCode: string | null = null;
  if (typeof body.shareCode === "string" && body.shareCode.length > 0) {
    const decoded = decodeShareCode(body.shareCode);
    if (!decoded.ok) {
      return NextResponse.json({ error: decoded.error }, { status: 400 });
    }
    shareCode = body.shareCode;
    monthlySavingUsd = analyse(decoded.lines).monthlySavingUsd;
  }

  const segment = segmentForSaving(monthlySavingUsd);
  const lead: Lead = {
    email,
    segment,
    monthlySavingUsd: Math.round(monthlySavingUsd),
    shareCode,
    createdAt: new Date().toISOString(),
  };

  const webhook = process.env.LEAD_WEBHOOK_URL;
  if (webhook) {
    try {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead),
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) throw new Error(`webhook ${res.status}`);
    } catch {
      return NextResponse.json(
        { error: "We could not save your email just now. Please try again." },
        { status: 502 },
      );
    }
  } else {
    memoryLeads.set(`${email}:${segment}`, lead);
  }

  return NextResponse.json({ ok: true, segment, message: SEGMENT_COPY[segment].done });
}
