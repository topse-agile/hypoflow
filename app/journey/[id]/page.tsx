import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { getOwnedJourney } from "@/lib/guards";
import { getCurrentUser } from "@/lib/session";
import { parseNodes } from "@/lib/journey";
import { FRAMEWORK_LIST } from "@/frameworks";
import { FreeTextEditor } from "@/components/FreeTextEditor";
import { ConsistencyChecker } from "@/components/ConsistencyChecker";

function isFilled(values: Record<string, unknown> | undefined): boolean {
  if (!values) return false;
  return Object.values(values).some((v) =>
    Array.isArray(v)
      ? v.some((x) => String(x).trim())
      : String(v ?? "").trim().length > 0,
  );
}

export default async function JourneyPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { journey } = await getOwnedJourney(params.id);
  if (!journey) notFound();

  const nodeValues = parseNodes(journey.nodes);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/journeys" className="text-sm text-slate-400 hover:underline">
            ← ジャーニー一覧
          </Link>
          <h1 className="text-2xl font-bold">{journey.title}</h1>
        </div>
        <Link
          href={`/journey/${journey.id}/graph`}
          className="rounded border border-slate-300 px-3 py-1.5 text-sm hover:bg-white"
        >
          グラフ表示
        </Link>
      </div>

      <FreeTextEditor journeyId={journey.id} initial={journey.freeText ?? ""} />

      <section>
        <h2 className="mb-3 font-semibold">フレームワーク</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {FRAMEWORK_LIST.map((fw) => {
            const filled = isFilled(nodeValues[fw.id]);
            return (
              <Link
                key={fw.id}
                href={`/journey/${journey.id}/${fw.id}`}
                className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm hover:border-slate-300"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{fw.name}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      filled
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {filled ? "入力済み" : "未入力"}
                  </span>
                </div>
                {fw.description && (
                  <p className="mt-1 text-sm text-slate-500">{fw.description}</p>
                )}
              </Link>
            );
          })}
        </div>
      </section>

      <ConsistencyChecker journeyId={journey.id} />
    </div>
  );
}
