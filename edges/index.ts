import type { Edge } from "@/engine/types";
import { DEFAULT_JOURNEY } from "./default-journey";

export const EDGES: Edge[] = [...DEFAULT_JOURNEY];

export const EDGES_BY_ID: Record<string, Edge> = Object.fromEntries(
  EDGES.map((e) => [e.id, e]),
);
