"use client";

import { useEffect, useMemo, useState } from "react";
import { MODELS } from "@/lib/pricing";
import {
  analyse,
  type QualityRequirement,
  type TaskType,
  type WorkloadLine,
} from "@/lib/engine";

const STORAGE_KEY = "meterline-workload-v1";

const DEFAULT_LINE: WorkloadLine = {
  modelId: "claude-sonnet-4.5",
  requestsPerMonth: 200_000,
  avgInputTokens: 3000,
  avgOutputTokens: 600,
  taskType: "chat",
  quality: "good",
  repeatedPrefixShare: 0.5,
  batchableShare: 0.2,
};

const TASKS: { value: TaskType; label: string }[] = [
  { value: "chat", label: "Chat" },
  { value: "classification", label: "Classification / extraction" },
  { value: "summarisation", label: "Summarisation" },
  { value: "code", label: "Code generation" },
  { value: "rag", label: "RAG / Q&A" },
  { value: "agentic", label: "Agentic / multi-step" },
];

const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function Home() {
  const [lines, setLines] = useState<WorkloadLine[]>([DEFAULT_LINE]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      // One-time hydration from localStorage after mount (client-only store).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setLines(JSON.parse(saved) as WorkloadLine[]);
    } catch {
      /* corrupted storage: keep defaults */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, hydrated]);

  const report = useMemo(() => analyse(lines), [lines]);

  const update = (i: number, patch: Partial<WorkloadLine>) =>
    setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <header className="text-center">
        <p className="text-sm font-semibold tracking-widest text-emerald-400">METERLINE</p>
        <h1 className="mt-2 text-4xl font-bold sm:text-5xl">
          Your LLM bill is probably 40% too high.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-zinc-400">
          Add your workload below. We price it against 18 models from 6 providers and
          show exactly what cheaper models, prompt caching, batch pricing and routing
          would save you. Free, no login, nothing stored on a server yet.
        </p>
      </header>

      <section aria-label="Workload" className="mt-10 space-y-4">
        {lines.map((line, i) => (
          <div key={i} className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">Workload line {i + 1}</h2>
              {lines.length > 1 && (
                <button
                  className="text-sm text-red-400 hover:underline"
                  onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))}
                >
                  Remove
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="col-span-2">
                <label htmlFor={`model-${i}`}>Current model</label>
                <select
                  id={`model-${i}`}
                  value={line.modelId}
                  onChange={(e) => update(i, { modelId: e.target.value })}
                >
                  {MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.provider} — {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`req-${i}`}>Requests / month</label>
                <input
                  id={`req-${i}`}
                  type="number"
                  min={0}
                  value={line.requestsPerMonth}
                  onChange={(e) => update(i, { requestsPerMonth: Number(e.target.value) })}
                />
              </div>
              <div>
                <label htmlFor={`task-${i}`}>Task type</label>
                <select
                  id={`task-${i}`}
                  value={line.taskType}
                  onChange={(e) => update(i, { taskType: e.target.value as TaskType })}
                >
                  {TASKS.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`in-${i}`}>Avg input tokens</label>
                <input
                  id={`in-${i}`}
                  type="number"
                  min={0}
                  value={line.avgInputTokens}
                  onChange={(e) => update(i, { avgInputTokens: Number(e.target.value) })}
                />
              </div>
              <div>
                <label htmlFor={`out-${i}`}>Avg output tokens</label>
                <input
                  id={`out-${i}`}
                  type="number"
                  min={0}
                  value={line.avgOutputTokens}
                  onChange={(e) => update(i, { avgOutputTokens: Number(e.target.value) })}
                />
              </div>
              <div>
                <label htmlFor={`q-${i}`}>Quality requirement</label>
                <select
                  id={`q-${i}`}
                  value={line.quality}
                  onChange={(e) => update(i, { quality: e.target.value as QualityRequirement })}
                >
                  <option value="frontier">Must stay frontier</option>
                  <option value="good">Good enough is fine</option>
                  <option value="cheapest">Cheapest that works</option>
                </select>
              </div>
              <div>
                <label htmlFor={`cache-${i}`}>Repeated-prefix share %</label>
                <input
                  id={`cache-${i}`}
                  type="number"
                  min={0}
                  max={100}
                  value={Math.round(line.repeatedPrefixShare * 100)}
                  onChange={(e) => update(i, { repeatedPrefixShare: Number(e.target.value) / 100 })}
                />
              </div>
              <div>
                <label htmlFor={`batch-${i}`}>Can wait 24h (batch) %</label>
                <input
                  id={`batch-${i}`}
                  type="number"
                  min={0}
                  max={100}
                  value={Math.round(line.batchableShare * 100)}
                  onChange={(e) => update(i, { batchableShare: Number(e.target.value) / 100 })}
                />
              </div>
            </div>
          </div>
        ))}
        <button
          className="rounded-lg border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-900"
          onClick={() => setLines((ls) => [...ls, { ...DEFAULT_LINE }])}
        >
          + Add workload line
        </button>
      </section>

      <section aria-label="Results" className="mt-10">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-800 p-5">
            <p className="text-xs uppercase tracking-wide text-zinc-400">Current spend</p>
            <p className="mt-1 text-3xl font-bold">{money(report.currentMonthlyUsd)}<span className="text-base text-zinc-400">/mo</span></p>
          </div>
          <div className="rounded-2xl border border-emerald-800 bg-emerald-950/40 p-5">
            <p className="text-xs uppercase tracking-wide text-emerald-300">Optimised spend</p>
            <p className="mt-1 text-3xl font-bold text-emerald-300">{money(report.optimisedMonthlyUsd)}<span className="text-base">/mo</span></p>
          </div>
          <div className="rounded-2xl border border-zinc-800 p-5">
            <p className="text-xs uppercase tracking-wide text-zinc-400">Annual saving</p>
            <p className="mt-1 text-3xl font-bold">{money(report.annualSavingUsd)}<span className="text-base text-zinc-400">/yr</span></p>
          </div>
        </div>

        {report.monthlySavingUsd > 1000 ? (
          <div className="mt-4 rounded-2xl bg-emerald-500 p-5 text-zinc-950">
            <p className="text-lg font-bold">You could save {money(report.monthlySavingUsd)}/month.</p>
            <p className="text-sm">Meterline can implement this for you — book a call and we will do the migration with you. (Call booking lands later this week.)</p>
          </div>
        ) : report.monthlySavingUsd < 50 ? (
          <p className="mt-4 rounded-2xl border border-zinc-800 p-4 text-sm text-zinc-300">
            Honestly, your stack is already close to efficient — potential saving is under
            $50/month. Price-drop alerts for your stack are coming later this week.
          </p>
        ) : null}

        <div className="mt-6 space-y-3">
          {report.lines.map((r, i) => (
            <article key={i} className="rounded-2xl border border-zinc-800 p-4">
              <p className="font-semibold">
                {r.currentModel.name} → {r.recommendedModel.name}:{" "}
                {money(r.currentMonthlyUsd)}/mo → {money(r.optimisedMonthlyUsd)}/mo
              </p>
              <p className="mt-1 text-sm text-zinc-400">{r.reason}</p>
              <ul className="mt-2 flex flex-wrap gap-2 text-xs">
                {r.levers.filter((l) => l.savingUsd > 0.5).map((l) => (
                  <li key={l.lever} className="rounded-full bg-zinc-900 px-3 py-1">
                    {l.lever}: −{money(l.savingUsd)}/mo
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-zinc-500">
                Top alternatives:{" "}
                {r.topAlternatives.map((a) => `${a.model.name} ${money(a.monthlyUsd)}/mo`).join(" · ")}
              </p>
            </article>
          ))}
        </div>

        <p className="mt-6 text-xs text-zinc-500">
          Assumptions, stated plainly: levers apply in order downgrade → caching → batch →
          routing → committed capacity, each on the remaining cost, so nothing is
          double-counted. Routing assumes 30% of requests are simple enough for a small
          model. Committed capacity is a flat 20% off list (Meterline discount assumption).
          Cache-write cost is excluded (prefix assumed already cached). Prices are list
          prices checked 18 Dec 2026 — sources in PRICING_SOURCES.md in the repo.
        </p>
      </section>
    </main>
  );
}
