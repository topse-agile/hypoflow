import { NextResponse } from "next/server";
import { getOwnedJourney } from "@/lib/guards";
import { toState } from "@/lib/journey";
import { registry } from "@/lib/registry";
import { checkConsistency } from "@/engine/validator";

// Cross-framework consistency check (vpc × lean_canvas × persona by default).
export async function POST(
  request: Request,
  { params }: { params: { id: string } },
) {
  const { journey } = await getOwnedJourney(params.id);
  if (!journey) return NextResponse.json({ error: "not found" }, { status: 404 });

  let frameworkIds = ["vpc", "lean_canvas", "persona"];
  try {
    const body = (await request.json()) as { frameworkIds?: string[] };
    if (body.frameworkIds?.length) frameworkIds = body.frameworkIds;
  } catch {
    // empty body is fine — use defaults
  }

  const state = toState(journey);
  try {
    const conflicts = await checkConsistency(registry, frameworkIds, state);
    return NextResponse.json({ conflicts });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
