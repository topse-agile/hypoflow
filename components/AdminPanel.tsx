"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Cred = { id: string; name: string; password: string };

export function AdminPanel({ userCount }: { userCount: number }) {
  const router = useRouter();
  const [names, setNames] = useState("");
  const [created, setCreated] = useState<Cred[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function create() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ names: names.split("\n") }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "作成に失敗しました");
      setCreated(data.created as Cred[]);
      setNames("");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function deleteAll() {
    if (!confirm("管理者以外のすべてのアカウントを削除します。よろしいですか？")) {
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/users", { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "削除に失敗しました");
      setCreated([]);
      alert(`${data.deleted} 件のアカウントを削除しました`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  function downloadCsv() {
    const header = "name,id,password\n";
    const rows = created
      .map((c) => `${csv(c.name)},${csv(c.id)},${csv(c.password)}`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "hypoflow-accounts.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-2 font-semibold">アカウント一括発行</h2>
        <p className="mb-3 text-sm text-slate-500">
          受講生の名前を1行に1名入力してください。ID とパスワードを自動生成します。
        </p>
        <textarea
          className="h-40 w-full rounded border border-slate-300 p-2 text-sm"
          placeholder={"山田太郎\n佐藤花子"}
          value={names}
          onChange={(e) => setNames(e.target.value)}
        />
        <div className="mt-3 flex items-center gap-3">
          <button
            onClick={create}
            disabled={busy}
            className="rounded bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
          >
            発行する
          </button>
          {error && <span className="text-sm text-rose-600">{error}</span>}
        </div>
      </section>

      {created.length > 0 && (
        <section className="rounded-lg border border-emerald-200 bg-emerald-50 p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-emerald-800">
              発行済みアカウント（この画面でのみ確認できます）
            </h2>
            <button
              onClick={downloadCsv}
              className="rounded bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-500"
            >
              CSV ダウンロード
            </button>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="py-1">名前</th>
                <th className="py-1">ID</th>
                <th className="py-1">パスワード</th>
              </tr>
            </thead>
            <tbody>
              {created.map((c) => (
                <tr key={c.id} className="border-t border-emerald-200">
                  <td className="py-1">{c.name}</td>
                  <td className="py-1 font-mono">{c.id}</td>
                  <td className="py-1 font-mono">{c.password}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <section className="rounded-lg border border-rose-200 bg-white p-5 shadow-sm">
        <h2 className="mb-1 font-semibold text-rose-700">演習後のクリーンアップ</h2>
        <p className="mb-3 text-sm text-slate-500">
          現在 {userCount} 件の受講生アカウントがあります。
        </p>
        <button
          onClick={deleteAll}
          disabled={busy}
          className="rounded bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-500 disabled:opacity-50"
        >
          受講生アカウントを一括削除
        </button>
      </section>
    </div>
  );
}

function csv(v: string): string {
  if (/[",\n]/.test(v)) return `"${v.replace(/"/g, '""')}"`;
  return v;
}
