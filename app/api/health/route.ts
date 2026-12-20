import { NextResponse } from "next/server";

/** Deploy smoke check: GET /api/health -> { ok: true, ... } */
export function GET() {
  return NextResponse.json({
    ok: true,
    service: "meterline",
    intakeConfigured: Boolean(process.env.LLM_API_KEY),
    leadWebhookConfigured: Boolean(process.env.LEAD_WEBHOOK_URL),
  });
}
