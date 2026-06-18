import { NextResponse } from "next/server";
import { getOwnedJourney } from "@/lib/guards";
import { saveNode } from "@/lib/journey";
import { FRAMEWORKS } from "@/frameworks";
import type { FrameworkValues } from "@/engine/types";

export async function POST(
  request: Request,
  { params }: { params: { id: string } },
) {
  const { journey } = await getOwnedJourney(params.id);
  if (!journey) return NextResponse.json({ error: "not found" }, { status: 404 });

  const { frameworkId, values } = (await request.json()) as {
    frameworkId: string;
    values: FrameworkValues;
  };
  if (!FRAMEWORKS[frameworkId]) {
    return NextResponse.json({ error: "unknown framework" }, { status: 400 });
  }

  await saveNode(journey.id, frameworkId, values ?? {});
  return NextResponse.json({ ok: true });
}
