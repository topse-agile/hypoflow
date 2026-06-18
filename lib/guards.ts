import { prisma } from "./db";
import { getCurrentUser } from "./session";

// Load a journey (with its nodes) only if it belongs to the current user.
export async function getOwnedJourney(journeyId: string) {
  const user = await getCurrentUser();
  if (!user) return { user: null, journey: null } as const;
  const journey = await prisma.journey.findFirst({
    where: { id: journeyId, userId: user.id },
    include: { nodes: true },
  });
  return { user, journey } as const;
}
