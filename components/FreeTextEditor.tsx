"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function FreeTextEditor({
  journeyId,
  initial,
}: {
  journeyId: string;
  initial: string;
}) {
  const router = useRouter();
  const [text, setText] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  async function save() {
    setSaving(true);
    setStatus("");
    try {
      const res = await fetch(`/api/journey/${journeyId}/freetext`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ freeText: text }),
      });
      if (!res.ok) throw new Error("保存に失敗しました");
      setStatus("保存しました");
      router.refresh();
    } catch (e) {
      setStatus(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-semibold">自由記述（出発点）</h2>
        <div className="flex items-center gap-3">
          {status && <span className="text-sm text-emerald-600">{status}</span>}
          <button
            onClick={save}
            disabled={saving}
            className="rounded bg-ink px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
          >
            {saving ? "保存中…" : "保存"}
          </button>
        </div>
      </div>
      <textarea
        className="h-32 w-full rounded border border-slate-300 p-2 text-sm"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="検証したい事業アイデアを自由に記述してください。"
      />
    </div>
  );
}
