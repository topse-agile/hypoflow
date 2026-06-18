// Framework registry. Add a new framework here (and an edge in edges/) to extend
// the tool — that's "Level 1" extension from SPEC.md.

import type { Framework } from "@/engine/types";
import { vpc } from "./vpc";
import { leanCanvas } from "./lean-canvas";
import { persona } from "./persona";
import { problemInterview } from "./problem-interview";

export const FRAMEWORK_LIST: Framework[] = [
  vpc,
  leanCanvas,
  persona,
  problemInterview,
];

export const FRAMEWORKS: Record<string, Framework> = Object.fromEntries(
  FRAMEWORK_LIST.map((f) => [f.id, f]),
);

export { vpc, leanCanvas, persona, problemInterview };
