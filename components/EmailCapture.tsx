"use client";

import { useState } from "react";
import { segmentForSaving, SEGMENT_COPY } from "@/lib/leads";

export default function EmailCapture({
  monthlySavingUsd,
  shareCode,
}: {
  monthlySavingUsd: number;
  shareCode: string;
}) {
  const segment = segmentForSaving(monthlySavingUsd);
  const copy = SEGMENT_COPY[segment];
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    | { kind: "idle" }
    | { kind: "loading" }
    | { kind: "done"; message: string }
    | { kind: "error"; message: string }
  >({ kind: "idle" });

  async function submit() {
    setStatus({ kind: "loading" });
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, shareCode }),
      });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) {
        setStatus({ kind: "error", message: data.error ?? "Something went wrong." });
        return;
      }
      setStatus({ kind: "done", message: data.message ?? copy.done });
    } catch {
      setStatus({ kind: "error", message: "Network error. Please try again." });
    }
  }

  return (
    <section
      aria-label="Email capture"
      className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5"
    >
      <h3 className="font-semibold">{copy.heading}</h3>
      <p className="mt-1 text-sm text-zinc-400">{copy.body}</p>
      {status.kind === "done" ? (
        <p className="mt-3 rounded-lg border border-emerald-800 bg-emerald-950/40 p-3 text-sm text-emerald-200">
          {status.message}
        </p>
      ) : (
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <label htmlFor={`lead-email-${segment}`} className="sr-only">
            Email address
          </label>
          <input
            id={`lead-email-${segment}`}
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
          />
          <button
            className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 disabled:opacity-50"
            disabled={status.kind === "loading" || email.trim().length === 0}
            onClick={submit}
          >
            {status.kind === "loading" ? "Saving…" : copy.button}
          </button>
        </div>
      )}
      {status.kind === "error" && (
        <p role="alert" className="mt-3 text-sm text-amber-300">
          {status.message}
        </p>
      )}
      <p className="mt-2 text-xs text-zinc-500">
        One email about this report. No spam, no sharing your address.
      </p>
    </section>
  );
}
