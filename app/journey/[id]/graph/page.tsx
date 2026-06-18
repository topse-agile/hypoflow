import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { getOwnedJourney } from "@/lib/guards";
import { getCurrentUser } from "@/lib/session";
import { parseNodes } from "@/lib/journey";
import { FRAMEWORK_LIST } from "@/frameworks";
import { EDGES } from "@/edges";
import { GraphViewer } from "@/components/graph/GraphViewer";

function isFilled(values: Record<string, unknown> | undefined): boolean {
  if (!values) return false;
  return Object.values(values).some((v) =>
    Array.isArray(v)
      ? v.some((x) => String(x).trim())
      : String(v ?? "").trim().length > 0,
  );
}

export default async function GraphPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { journey } = await getOwnedJourney(params.id);
  if (!journey) notFound();

  const nodeValues = parseNodes(journey.nodes);
  const nodes = FRAMEWORK_LIST.map((fw) => ({
    id: fw.id,
    name: fw.name,
    filled: isFilled(nodeValues[fw.id]),
  }));
  const edges = EDGES.map((e) => ({
    id: e.id,
    label: e.label,
    sources: e.sources.map((s) => s.frameworkId),
    target: e.target.frameworkId,
  }));

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Link
          href={`/journey/${journey.id}`}
          className="text-sm text-slate-400 hover:underline"
        >
          ← {journey.title}
        </Link>
        <h1 className="text-2xl font-bold">ジャーニーのグラフ</h1>
        <p className="text-sm text-slate-500">
          フレームワーク（ノード）とエッジによる変換の流れ。チップをクリックで編集画面へ。
        </p>
      </div>
      <GraphViewer journeyId={journey.id} nodes={nodes} edges={edges} />
    </div>
  );
}
