"use client";

import { useState } from "react";

type Conflict = {
  id: string;
  frameworks: string[];
  description: string;
  optionA: { label: string; resolution: string };
  optionB: { label: string; resolution: string };
};

export function ConsistencyChecker({ journeyId }: { journeyId: string }) {
  const [busy, setBusy] = useState(false);
  const [conflicts, setConflicts] = useState<Conflict[] | null>(null);
  const [choice, setChoice] = useState<Record<string, "A" | "B">>({});
  const [error, setError] = useState("");

  async function check() {
    setBusy(true);
    setError("");
    setConflicts(null);
    try {
      const res = await fetch(`/api/journey/${journeyId}/check`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "チェックに失敗しました");
      setConflicts(data.conflicts as Conflict[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-semibold">整合性チェック（VPC × Lean Canvas × ペルソナ）</h2>
        <button
          onClick={check}
          disabled={busy}
          className="rounded bg-amber-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-500 disabled:opacity-50"
        >
          {busy ? "チェック中…" : "コンフリクトを検出"}
        </button>
      </div>
      {error && <p className="text-sm text-rose-600">{error}</p>}
      {conflicts && conflicts.length === 0 && (
        <p className="text-sm text-emerald-600">矛盾は検出されませんでした。</p>
      )}
      {conflicts && conflicts.length > 0 && (
        <ul className="mt-2 flex flex-col gap-3">
          {conflicts.map((c) => {
            const picked = choice[c.id];
            return (
              <li
                key={c.id}
                className="rounded-lg border border-amber-200 bg-amber-50 p-4"
              >
                <div className="mb-1 text-xs text-amber-700">
                  {c.frameworks.join(" × ")}
                </div>
                <p className="mb-3 text-sm font-medium text-ink">
                  {c.description}
                </p>
                <div className="grid gap-2 md:grid-cols-2">
                  {(["A", "B"] as const).map((key) => {
                    const opt = key === "A" ? c.optionA : c.optionB;
                    const active = picked === key;
                    return (
                      <button
                        key={key}
                        onClick={() =>
                          setChoice((p) => ({ ...p, [c.id]: key }))
                        }
                        className={`rounded border p-3 text-left text-sm ${
                          active
                            ? "border-amber-500 bg-white ring-2 ring-amber-300"
                            : "border-slate-200 bg-white hover:border-amber-300"
                        }`}
                      >
                        <div className="font-semibold">
                          {key}案: {opt.label}
                        </div>
                        <div className="mt-1 text-slate-600">
                          {opt.resolution}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {picked && (
                  <p className="mt-2 text-xs text-amber-700">
                    {picked}案を採用 — 各フレームワークを上記方針に沿って手直ししてください。
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
