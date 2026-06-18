import { NextResponse } from "next/server";
import { getOwnedJourney } from "@/lib/guards";
import { toState, saveNode } from "@/lib/journey";
import { registry } from "@/lib/registry";
import { EDGES_BY_ID } from "@/edges";
import { isEdgeRunnable } from "@/engine/graph";
import { runEdge } from "@/engine/runner";

// Execute one edge: resolve its prompt, call the LLM, persist the target node.
export async function POST(
  request: Request,
  { params }: { params: { id: string } },
) {
  const { journey } = await getOwnedJourney(params.id);
  if (!journey) return NextResponse.json({ error: "not found" }, { status: 404 });

  const { edgeId } = (await request.json()) as { edgeId: string };
  const edge = EDGES_BY_ID[edgeId];
  if (!edge) return NextResponse.json({ error: "unknown edge" }, { status: 400 });

  const state = toState(journey);
  if (!isEdgeRunnable(registry, edge, state)) {
    return NextResponse.json(
      { error: "入力フレームワークが未入力のため実行できません" },
      { status: 400 },
    );
  }

  try {
    const result = await runEdge(registry, edge, state);
    await saveNode(journey.id, result.frameworkId, result.values);
    return NextResponse.json(result);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
