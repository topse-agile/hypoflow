import Link from "next/link";

export type GraphNode = {
  id: string;
  name: string;
  filled: boolean;
};

export type GraphEdge = {
  id: string;
  label: string;
  sources: string[]; // framework ids (or "free_text")
  target: string;
};

type Props = {
  journeyId: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
};

function nodeName(nodes: GraphNode[], id: string) {
  if (id === "free_text") return "自由記述";
  return nodes.find((n) => n.id === id)?.name ?? id;
}

function Chip({
  nodes,
  journeyId,
  id,
}: {
  nodes: GraphNode[];
  journeyId: string;
  id: string;
}) {
  const filled = id === "free_text" || nodes.find((n) => n.id === id)?.filled;
  const cls = filled
    ? "border-emerald-300 bg-emerald-50 text-emerald-700"
    : "border-slate-200 bg-slate-50 text-slate-400";
  const label = nodeName(nodes, id);
  if (id === "free_text") {
    return (
      <span className={`rounded-full border px-3 py-1 text-xs font-medium ${cls}`}>
        {label}
      </span>
    );
  }
  return (
    <Link
      href={`/journey/${journeyId}/${id}`}
      className={`rounded-full border px-3 py-1 text-xs font-medium hover:underline ${cls}`}
    >
      {label}
    </Link>
  );
}

// Simple, robust graph rendering: the journey is a series of edge "steps", each
// showing source frameworks → target framework, color-coded by whether the
// target already has data.
export function GraphViewer({ journeyId, nodes, edges }: Props) {
  return (
    <div className="flex flex-col gap-3">
      {edges.map((e) => (
        <div
          key={e.id}
          className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="flex flex-wrap items-center gap-1">
            {e.sources.map((s) => (
              <Chip key={s} nodes={nodes} journeyId={journeyId} id={s} />
            ))}
          </div>
          <div className="px-1 text-slate-400">
            <span className="text-xs">{e.label}</span> →
          </div>
          <Chip nodes={nodes} journeyId={journeyId} id={e.target} />
        </div>
      ))}
    </div>
  );
}
