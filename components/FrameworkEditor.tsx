"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Framework, FieldValue, FrameworkValues } from "@/engine/types";
import { FrameworkLayout } from "./layouts";
import { FieldCell } from "./FieldCell";

type EdgeInfo = { id: string; label: string; runnable: boolean };

type Props = {
  journeyId: string;
  framework: Framework;
  initialValues: FrameworkValues;
  edges: EdgeInfo[];
};

export function FrameworkEditor({
  journeyId,
  framework,
  initialValues,
  edges,
}: Props) {
  const router = useRouter();
  const [values, setValues] = useState<FrameworkValues>(initialValues);
  const [saving, setSaving] = useState(false);
  const [running, setRunning] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("");
  const [error, setError] = useState<string>("");

  const fieldMap = Object.fromEntries(framework.fields.map((f) => [f.id, f]));

  const update = (fid: string, v: FieldValue) =>
    setValues((prev) => ({ ...prev, [fid]: v }));

  async function save() {
    setSaving(true);
    setError("");
    setStatus("");
    try {
      const res = await fetch(`/api/journey/${journeyId}/node`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ frameworkId: framework.id, values }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "保存に失敗しました");
      setStatus("保存しました");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  }

  async function runEdge(edgeId: string) {
    setRunning(edgeId);
    setError("");
    setStatus("");
    try {
      const res = await fetch(`/api/journey/${journeyId}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ edgeId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "実行に失敗しました");
      setValues(data.values as FrameworkValues);
      setStatus("LLM が叩き台を生成しました");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setRunning(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {edges.map((e) => (
          <button
            key={e.id}
            onClick={() => runEdge(e.id)}
            disabled={!e.runnable || running !== null}
            className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
            title={e.runnable ? "" : "入力フレームワークが未入力です"}
          >
            {running === e.id ? "生成中…" : `⚡ ${e.label}`}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-3">
          {status && <span className="text-sm text-emerald-600">{status}</span>}
          {error && <span className="text-sm text-rose-600">{error}</span>}
          <button
            onClick={save}
            disabled={saving}
            className="rounded-md bg-ink px-4 py-1.5 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
          >
            {saving ? "保存中…" : "保存"}
          </button>
        </div>
      </div>

      <FrameworkLayout
        framework={framework}
        renderField={(fid) => {
          const field = fieldMap[fid];
          if (!field) return null;
          return (
            <FieldCell
              field={field}
              value={values[fid]}
              onChange={(v) => update(fid, v)}
            />
          );
        }}
      />
    </div>
  );
}
