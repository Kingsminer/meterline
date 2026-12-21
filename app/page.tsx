"use client";

import { useEffect, useMemo, useState } from "react";
import { MODELS } from "@/lib/pricing";
import {
  analyse,
  type QualityRequirement,
  type TaskType,
  type WorkloadLine,
} from "@/lib/engine";
import { encodeShareCode } from "@/lib/share";
import { MAX_LINES, PRESETS, percentToShare, sanitizeLines } from "@/lib/workload";
import EmailCapture from "@/components/EmailCapture";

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

const LEVER_LABELS: Record<string, string> = {
  downgrade: "Cheaper model",
  caching: "Prompt caching",
  batch: "Batch pricing",
  routing: "Routing simple requests",
  committed: "Committed capacity (20%)",
};

export default function Home() {
  const [lines, setLines] = useState<WorkloadLine[]>([DEFAULT_LINE]);
  const [hydrated, setHydrated] = useState(false);
  const [intakeText, setIntakeText] = useState("");
  const [intakeStatus, setIntakeStatus] = useState<
    | { kind: "idle" }
    | { kind: "loading" }
    | { kind: "error"; message: string }
    | { kind: "done"; message: string }
  >({ kind: "idle" });
  const [inferred, setInferred] = useState<string[][]>([]);
  const [shareStatus, setShareStatus] = useState<string>("");

  async function copyShareLink() {
    const url = `${window.location.origin}/r/${encodeShareCode(lines)}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareStatus("Shareable report link copied — anyone with it sees this report.");
    } catch {
      setShareStatus(url);
    }
  }

  async function runIntake() {
    setIntakeStatus({ kind: "loading" });
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: intakeText }),
      });
      const data = (await response.json()) as {
        lines?: (WorkloadLine & { inferredFields?: string[] })[];
        error?: string;
      };
      if (!response.ok || !data.lines?.length) {
        setIntakeStatus({
          kind: "error",
          message:
            data.error ??
            "AI intake could not process that. The manual form below still works.",
        });
        return;
      }
      setLines(
        data.lines.map((l) => ({
          modelId: l.modelId,
          requestsPerMonth: l.requestsPerMonth,
          avgInputTokens: l.avgInputTokens,
          avgOutputTokens: l.avgOutputTokens,
          taskType: l.taskType,
          quality: l.quality,
          repeatedPrefixShare: l.repeatedPrefixShare,
          batchableShare: l.batchableShare,
        })),
      );
      setInferred(data.lines.map((l) => l.inferredFields ?? []));
      setIntakeStatus({
        kind: "done",
        message:
          "Workload lines filled in below — review and edit them before trusting the numbers. Fields the AI had to guess are marked.",
      });
    } catch {
      setIntakeStatus({
        kind: "error",
        message: "AI intake is unreachable right now. The manual form below still works.",
      });
    }
  }

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      // One-time hydration from localStorage after mount (client-only store).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setLines(sanitizeLines(JSON.parse(saved), DEFAULT_LINE));
    } catch {
      /* corrupted storage: keep defaults */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, hydrated]);

  const report = useMemo(() => analyse(lines), [lines]);

  const update = (i: number, patch: Partial<WorkloadLine>) => {
    setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
    // Editing a guessed field means it is no longer a guess.
    setInferred((all) =>
      all.map((fields, j) =>
        j === i ? fields.filter((f) => !(f in patch)) : fields,
      ),
    );
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <header className="text-center">
        <p className="text-sm font-semibold tracking-widest text-emerald-400">METERLINE</p>
        <h1 className="mt-2 text-4xl font-bold sm:text-5xl">
          Your LLM bill is probably 40% too high.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-zinc-400">
          Add your workload below. We price it against {MODELS.length} models from 6 providers and
          show exactly what cheaper models, prompt caching, batch pricing and routing
          would save you. Free, no login, nothing stored on a server yet.
        </p>
      </header>

      <section aria-label="Example workloads" className="mt-8">
        <p className="text-center text-sm text-zinc-400">
          No numbers handy? Start from an example, then edit:
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              title={preset.description}
              className="rounded-full border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-900"
              onClick={() => {
                setLines(preset.lines.map((l) => ({ ...l })));
                setInferred([]);
                setShareStatus("");
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </section>

      <section aria-label="Describe your workload" className="mt-10 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4">
        <h2 className="font-semibold">Describe it in plain English</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Example: &ldquo;We run a support chatbot on GPT-4o, about 10,000 chats a day,
          roughly 2,500 input and 400 output tokens each. Most of the input is the same
          system prompt. Quality has to stay high, and nothing can wait.&rdquo;
        </p>
        <label htmlFor="intake" className="mt-3">
          Your workload, in your own words
        </label>
        <textarea
          id="intake"
          rows={4}
          maxLength={4000}
          value={intakeText}
          onChange={(e) => setIntakeText(e.target.value)}
          placeholder="Model, volume, token counts, task, quality needs…"
          className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
        />
        <div className="mt-3 flex items-center gap-3">
          <button
            className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 disabled:opacity-50"
            disabled={intakeStatus.kind === "loading" || intakeText.trim().length < 10}
            onClick={runIntake}
          >
            {intakeStatus.kind === "loading" ? "Reading…" : "Fill the form for me"}
          </button>
          <p className="text-xs text-zinc-500">
            AI only fills the form — all pricing maths is deterministic code you can audit.
          </p>
        </div>
        {intakeStatus.kind === "error" && (
          <p role="alert" aria-live="polite" className="mt-3 rounded-lg border border-amber-800 bg-amber-950/40 p-3 text-sm text-amber-200">
            {intakeStatus.message}
          </p>
        )}
        {intakeStatus.kind === "done" && (
          <p aria-live="polite" className="mt-3 rounded-lg border border-emerald-800 bg-emerald-950/40 p-3 text-sm text-emerald-200">
            {intakeStatus.message}
          </p>
        )}
      </section>

      <section aria-label="Workload" className="mt-10 space-y-4">
        {lines.map((line, i) => (
          <div key={i} className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">
                Workload line {i + 1}
                {inferred[i]?.length ? (
                  <span className="ml-2 rounded-full bg-amber-950 px-2 py-0.5 text-xs font-normal text-amber-300">
                    AI guessed: {inferred[i].join(", ")} — please check
                  </span>
                ) : null}
              </h2>
              {lines.length > 1 && (
                <button
                  className="text-sm text-red-400 hover:underline"
                  onClick={() => { setLines((ls) => ls.filter((_, j) => j !== i)); setInferred((all) => all.filter((_, j) => j !== i)); }}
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
                  onChange={(e) => update(i, { requestsPerMonth: Math.max(0, Number(e.target.value) || 0) })}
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
                  onChange={(e) => update(i, { avgInputTokens: Math.max(0, Number(e.target.value) || 0) })}
                />
              </div>
              <div>
                <label htmlFor={`out-${i}`}>Avg output tokens</label>
                <input
                  id={`out-${i}`}
                  type="number"
                  min={0}
                  value={line.avgOutputTokens}
                  onChange={(e) => update(i, { avgOutputTokens: Math.max(0, Number(e.target.value) || 0) })}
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
                  onChange={(e) => update(i, { repeatedPrefixShare: percentToShare(e.target.value) })}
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
                  onChange={(e) => update(i, { batchableShare: percentToShare(e.target.value) })}
                />
              </div>
            </div>
          </div>
        ))}
        <button
          type="button"
          disabled={lines.length >= MAX_LINES}
          className="rounded-lg border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-900 disabled:opacity-50"
          onClick={() => setLines((ls) => [...ls, { ...DEFAULT_LINE }])}
        >
          + Add workload line{lines.length >= MAX_LINES ? ` (max ${MAX_LINES})` : ""}
        </button>
      </section>

      <section aria-label="Results" className="mt-10">
        {report.currentMonthlyUsd === 0 && (
          <p className="mb-4 rounded-2xl border border-zinc-800 p-5 text-sm text-zinc-400">
            Add requests and token counts above — or pick an example workload —
            and your current spend, optimised spend and saving will appear here.
          </p>
        )}
        <p className="sr-only" aria-live="polite">
          Current spend {money(report.currentMonthlyUsd)} per month, optimised{" "}
          {money(report.optimisedMonthlyUsd)} per month, saving{" "}
          {money(report.monthlySavingUsd)} per month.
        </p>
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

        {report.monthlySavingUsd > 0 && (
          <div className="mt-4 rounded-2xl border border-zinc-800 p-5">
            <h3 className="text-sm font-semibold">Where the saving comes from</h3>
            <ul className="mt-3 space-y-2">
              {report.leverTotals
                .filter((l) => l.savingUsd > 0.5)
                .map((l) => (
                  <li key={l.lever} className="flex items-center gap-3 text-sm">
                    <span className="w-48 shrink-0 text-zinc-400">
                      {LEVER_LABELS[l.lever]}
                    </span>
                    <span className="h-3 flex-1 overflow-hidden rounded bg-zinc-900">
                      <span
                        className="block h-full bg-emerald-500"
                        style={{
                          width: `${Math.max(2, (l.savingUsd / report.monthlySavingUsd) * 100)}%`,
                        }}
                      />
                    </span>
                    <span className="w-28 shrink-0 text-right">
                      −{money(l.savingUsd)}/mo
                    </span>
                  </li>
                ))}
            </ul>
            <p className="mt-2 text-xs text-zinc-500">
              Levers apply in order to the remaining cost, so the bars sum exactly to
              the total saving — nothing is double-counted.
            </p>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            className="rounded-lg border border-emerald-700 px-4 py-2 text-sm font-semibold text-emerald-300 hover:bg-emerald-950/40"
            onClick={copyShareLink}
          >
            Copy shareable report link
          </button>
          {shareStatus && <p aria-live="polite" className="break-all text-xs text-zinc-400">{shareStatus}</p>}
        </div>

        <EmailCapture
          monthlySavingUsd={report.monthlySavingUsd}
          shareCode={encodeShareCode(lines)}
        />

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
          prices checked 18 Dec 2026, Mistral and DeepSeek re-verified 21 Dec 2026 —
          sources in PRICING_SOURCES.md in the repo.
        </p>

        <details className="mt-6 rounded-2xl border border-zinc-800 p-4">
          <summary className="cursor-pointer text-sm font-semibold">
            The price list behind these numbers ({MODELS.length} models, USD per 1M tokens)
          </summary>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-zinc-400">
                  <th className="py-1 pr-3">Model</th>
                  <th className="py-1 pr-3">Input</th>
                  <th className="py-1 pr-3">Cached input</th>
                  <th className="py-1 pr-3">Output</th>
                  <th className="py-1">Batch</th>
                </tr>
              </thead>
              <tbody>
                {MODELS.map((m) => (
                  <tr key={m.id} className="border-t border-zinc-900">
                    <td className="py-1 pr-3">{m.provider} — {m.name}</td>
                    <td className="py-1 pr-3">${m.inputPer1M}</td>
                    <td className="py-1 pr-3">
                      {m.cacheReadPer1M === null ? "—" : `$${m.cacheReadPer1M}`}
                    </td>
                    <td className="py-1 pr-3">${m.outputPer1M}</td>
                    <td className="py-1">
                      {m.batchDiscount > 0 ? `${m.batchDiscount * 100}% off` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-zinc-500">
            DeepSeek prices are peak-hour list prices (off-peak is half), so savings
            are never overstated. Full sources: PRICING_SOURCES.md in the repo.
          </p>
        </details>
      </section>
    </main>
  );
}
