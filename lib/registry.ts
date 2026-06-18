import type { Registry } from "@/engine/graph";
import { FRAMEWORKS } from "@/frameworks";
import { EDGES } from "@/edges";

// The single registry used across the app (engine + UI).
export const registry: Registry = {
  frameworks: FRAMEWORKS,
  edges: EDGES,
};
