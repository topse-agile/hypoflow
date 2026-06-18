// Consistency checking.
//
//  - validateFramework: checks a single framework's internal rules.
//  - checkConsistency: cross-framework conflict detection (the default journey's
//    vpc × lean_canvas × persona step). Conflicts come back with A/B resolution
//    options the user picks between.

import { getAnthropic, MODEL } from "@/lib/ai/client";
import { loadPrompt } from "@/lib/ai/prompts";
import { getFramework, renderValue, type Registry } from "./graph";
import type { Framework, JourneyState } from "./types";

export type Conflict = {
  id: string;
  frameworks: string[]; // framework ids involved
  description: string;
  optionA: { label: string; resolution: string };
  optionB: { label: string; resolution: string };
};

const conflictSchema = {
  type: "object",
  properties: {
    conflicts: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          frameworks: { type: "array", items: { type: "string" } },
          description: { type: "string" },
          optionA: {
            type: "object",
            properties: {
              label: { type: "string" },
              resolution: { type: "string" },
            },
            required: ["label", "resolution"],
            additionalProperties: false,
          },
          optionB: {
            type: "object",
            properties: {
              label: { type: "string" },
              resolution: { type: "string" },
            },
            required: ["label", "resolution"],
            additionalProperties: false,
          },
        },
        required: ["id", "frameworks", "description", "optionA", "optionB"],
        additionalProperties: false,
      },
    },
  },
  required: ["conflicts"],
  additionalProperties: false,
};

function dumpFramework(fw: Framework, state: JourneyState): string {
  const values = state.nodes[fw.id] ?? {};
  const lines = fw.fields
    .map((f) => {
      const v = renderValue(values[f.id]).trim();
      return v ? `## ${f.label}\n${v}` : null;
    })
    .filter(Boolean);
  return `# ${fw.name} (${fw.id})\n${lines.join("\n\n")}`;
}

export async function checkConsistency(
  reg: Registry,
  frameworkIds: string[],
  state: JourneyState,
): Promise<Conflict[]> {
  const present = frameworkIds.filter((id) => state.nodes[id]);
  if (present.length < 2) return [];

  const system = await loadPrompt("consistency-system.md");
  const dump = present
    .map((id) => dumpFramework(getFramework(reg, id), state))
    .join("\n\n");

  const anthropic = getAnthropic();
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 6000,
    system,
    output_config: { format: { type: "json_schema", schema: conflictSchema } },
    messages: [
      {
        role: "user",
        content: `次のフレームワーク群の整合性をチェックし、矛盾を検出してください。\n\n${dump}`,
      },
    ],
  });

  const text = response.content.find((b) => b.type === "text");
  if (!text || text.type !== "text") return [];
  const parsed = JSON.parse(text.text) as { conflicts: Conflict[] };
  return parsed.conflicts ?? [];
}

// Single-framework internal-rule validation (frameworks with `validations`).
export async function validateFramework(
  reg: Registry,
  frameworkId: string,
  state: JourneyState,
): Promise<Conflict[]> {
  const fw = getFramework(reg, frameworkId);
  if (!fw.validations || fw.validations.length === 0) return [];

  const system = await loadPrompt("consistency-system.md");
  const dump = dumpFramework(fw, state);
  const rules = fw.validations
    .map((r) => `- ${r.description} (対象: ${r.fields.join(", ")})`)
    .join("\n");

  const anthropic = getAnthropic();
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4000,
    system,
    output_config: { format: { type: "json_schema", schema: conflictSchema } },
    messages: [
      {
        role: "user",
        content: `次のフレームワークについて、以下の内部整合性ルールに違反していないか確認してください。\n\n## ルール\n${rules}\n\n## 内容\n${dump}`,
      },
    ],
  });

  const text = response.content.find((b) => b.type === "text");
  if (!text || text.type !== "text") return [];
  const parsed = JSON.parse(text.text) as { conflicts: Conflict[] };
  return parsed.conflicts ?? [];
}
