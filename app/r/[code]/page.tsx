import type { Metadata } from "next";
import Link from "next/link";
import { analyse } from "@/lib/engine";
import { decodeShareCode } from "@/lib/share";
import EmailCapture from "@/components/EmailCapture";

const money = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

const LEVER_LABELS: Record<string, string> = {
  downgrade: "Cheaper model",
  caching: "Prompt caching",
  batch: "Batch pricing",
  routing: "Routing simple requests",
  committed: "Committed capacity (20%)",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const decoded = decodeShareCode(code);
  if (!decoded.ok) return { title: "Meterline report" };
  const report = analyse(decoded.lines);
  const title = `Meterline report: save ${money(report.monthlySavingUsd)}/month on LLM costs`;
  const description = `Current spend ${money(report.currentMonthlyUsd)}/mo, optimised ${money(
    report.optimisedMonthlyUsd,
  )}/mo — ${money(report.annualSavingUsd)}/year potential saving, lever by lever.`;
  return { title, description, openGraph: { title, description } };
}

export default async function ReportPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const decoded = decodeShareCode(code);

  if (!decoded.ok) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-3xl font-bold">This report link does not work</h1>
        <p className="mt-3 text-zinc-400">{decoded.error}</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950"
        >
          Run your own numbers
        </Link>
      </main>
    );
  }

  const report = analyse(decoded.lines);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <header className="text-center">
        <p className="text-sm font-semibold tracking-widest text-emerald-400">METERLINE REPORT</p>
        <h1 className="mt-2 text-4xl font-bold">
          You could save {money(report.monthlySavingUsd)}/month
        </h1>
        <p className="mt-3 text-zinc-400">
          Shared report — the numbers below are recomputed from the workload in this
          link, with the same deterministic engine as the home page.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-zinc-800 p-5">
          <p className="text-xs uppercase tracking-wide text-zinc-400">Current spend</p>
          <p className="mt-1 text-3xl font-bold">
            {money(report.currentMonthlyUsd)}
            <span className="text-base text-zinc-400">/mo</span>
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-800 bg-emerald-950/40 p-5">
          <p className="text-xs uppercase tracking-wide text-emerald-300">Optimised spend</p>
          <p className="mt-1 text-3xl font-bold text-emerald-300">
            {money(report.optimisedMonthlyUsd)}
            <span className="text-base">/mo</span>
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-800 p-5">
          <p className="text-xs uppercase tracking-wide text-zinc-400">Annual saving</p>
          <p className="mt-1 text-3xl font-bold">
            {money(report.annualSavingUsd)}
            <span className="text-base text-zinc-400">/yr</span>
          </p>
        </div>
      </div>

      {report.monthlySavingUsd > 0 && (
        <div className="mt-4 rounded-2xl border border-zinc-800 p-5">
          <h2 className="text-sm font-semibold">Where the saving comes from</h2>
          <ul className="mt-3 space-y-2">
            {report.leverTotals
              .filter((l) => l.savingUsd > 0.5)
              .map((l) => (
                <li key={l.lever} className="flex items-center gap-3 text-sm">
                  <span className="w-48 shrink-0 text-zinc-400">{LEVER_LABELS[l.lever]}</span>
                  <span className="h-3 flex-1 overflow-hidden rounded bg-zinc-900">
                    <span
                      className="block h-full bg-emerald-500"
                      style={{
                        width: `${Math.max(2, (l.savingUsd / report.monthlySavingUsd) * 100)}%`,
                      }}
                    />
                  </span>
                  <span className="w-28 shrink-0 text-right">−{money(l.savingUsd)}/mo</span>
                </li>
              ))}
          </ul>
        </div>
      )}

      <div className="mt-6 space-y-3">
        {report.lines.map((r, i) => (
          <article key={i} className="rounded-2xl border border-zinc-800 p-4">
            <p className="font-semibold">
              {r.currentModel.name} → {r.recommendedModel.name}:{" "}
              {money(r.currentMonthlyUsd)}/mo → {money(r.optimisedMonthlyUsd)}/mo
            </p>
            <p className="mt-1 text-sm text-zinc-400">{r.reason}</p>
          </article>
        ))}
      </div>

      <EmailCapture monthlySavingUsd={report.monthlySavingUsd} shareCode={code} />

      <p className="mt-6 text-center text-sm text-zinc-400">
        <Link href="/" className="text-emerald-400 hover:underline">
          Run your own workload →
        </Link>
      </p>
      <p className="mt-4 text-xs text-zinc-500">
        Assumptions: levers apply in order downgrade → caching → batch → routing →
        committed capacity, each on the remaining cost, so nothing is double-counted.
        Routing assumes 30% simple requests; committed capacity is a flat 20% off
        list; cache-write cost is excluded. List prices re-verified 21–22 Dec 2026.
      </p>
    </main>
  );
}
