import { ImageResponse } from "next/og";
import { analyse } from "@/lib/engine";
import { decodeShareCode } from "@/lib/share";

export const alt = "Meterline LLM cost report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const money = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

export default async function OgImage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const decoded = decodeShareCode(code);
  const report = decoded.ok ? analyse(decoded.lines) : null;

  const headline = report
    ? `Save ${money(report.monthlySavingUsd)}/month`
    : "Your LLM bill is probably 40% too high.";
  const subline = report
    ? `${money(report.currentMonthlyUsd)}/mo to ${money(report.optimisedMonthlyUsd)}/mo · ${money(report.annualSavingUsd)}/year`
    : "Free LLM cost optimizer — no login.";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 72,
          backgroundColor: "#09090b",
          color: "#fafafa",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 6, color: "#34d399" }}>
          METERLINE
        </div>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 700, marginTop: 24 }}>
          {headline}
        </div>
        <div style={{ display: "flex", fontSize: 36, color: "#a1a1aa", marginTop: 20 }}>
          {subline}
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#71717a", marginTop: 36 }}>
          Cheaper models · prompt caching · batch pricing · routing
        </div>
      </div>
    ),
    size,
  );
}
