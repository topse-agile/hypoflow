import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getOwnedJourney } from "@/lib/guards";

export async function POST(
  request: Request,
  { params }: { params: { id: string } },
) {
  const { journey } = await getOwnedJourney(params.id);
  if (!journey) return NextResponse.json({ error: "not found" }, { status: 404 });

  const { freeText } = (await request.json()) as { freeText: string };
  await prisma.journey.update({
    where: { id: journey.id },
    data: { freeText: String(freeText ?? "") },
  });
  return NextResponse.json({ ok: true });
}
