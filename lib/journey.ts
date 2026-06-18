import type { FrameworkValues, JourneyState } from "@/engine/types";
import { prisma } from "./db";

type NodeRow = { frameworkId: string; fields: string };

export function parseNodes(
  nodes: NodeRow[],
): Record<string, FrameworkValues> {
  const out: Record<string, FrameworkValues> = {};
  for (const n of nodes) {
    try {
      out[n.frameworkId] = JSON.parse(n.fields) as FrameworkValues;
    } catch {
      out[n.frameworkId] = {};
    }
  }
  return out;
}

export function toState(journey: {
  freeText: string | null;
  nodes: NodeRow[];
}): JourneyState {
  return {
    freeText: journey.freeText ?? "",
    nodes: parseNodes(journey.nodes),
  };
}

// Upsert a framework node's values within a journey.
export async function saveNode(
  journeyId: string,
  frameworkId: string,
  values: FrameworkValues,
) {
  const fields = JSON.stringify(values);
  await prisma.journeyNode.upsert({
    where: { journeyId_frameworkId: { journeyId, frameworkId } },
    create: { journeyId, frameworkId, fields },
    update: { fields },
  });
}
