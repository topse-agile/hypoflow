// Edge execution: resolve the prompt template, ask the LLM to fill in the
// target framework's fields, and return structured values.

import { getAnthropic, MODEL } from "@/lib/ai/client";
import { loadPrompt } from "@/lib/ai/prompts";
import {
  describeSources,
  expandRef,
  getFramework,
  resolveTemplate,
  type Registry,
} from "./graph";
import type { Edge, Field, FrameworkValues, JourneyState } from "./types";

// Build a JSON schema for the subset of target fields the edge produces.
function buildSchema(fields: Field[]) {
  const properties: Record<string, unknown> = {};
  for (const f of fields) {
    if (f.type === "list") {
      properties[f.id] = {
        type: "array",
        items: { type: "string" },
        description: `${f.label}: ${f.description}`,
      };
    } else {
      properties[f.id] = {
        type: "string",
        description: `${f.label}: ${f.description}`,
      };
    }
  }
  return {
    type: "object",
    properties,
    required: fields.map((f) => f.id),
    additionalProperties: false,
  };
}

function targetFields(reg: Registry, edge: Edge): Field[] {
  const fw = getFramework(reg, edge.target.frameworkId);
  const ids = new Set(expandRef(reg, edge.target));
  return fw.fields.filter((f) => ids.has(f.id));
}

export type RunEdgeResult = {
  frameworkId: string;
  values: FrameworkValues;
};

export async function runEdge(
  reg: Registry,
  edge: Edge,
  state: JourneyState,
): Promise<RunEdgeResult> {
  const fields = targetFields(reg, edge);
  if (fields.length === 0) {
    throw new Error(`Edge ${edge.id} has no resolvable target fields`);
  }

  const system = await loadPrompt("edge-system.md");
  const targetFw = getFramework(reg, edge.target.frameworkId);
  const resolvedPrompt = resolveTemplate(edge.prompt, state);
  const context = describeSources(reg, edge, state);
  const schema = buildSchema(fields);

  const userContent = [
    "## 入力フレームワークの内容",
    context || "(入力なし)",
    "",
    "## タスク",
    resolvedPrompt,
    "",
    `## 出力対象フレームワーク: ${targetFw.name}`,
    "上記タスクに基づき、次の各フィールドを埋めてください。",
    fields.map((f) => `- ${f.id} (${f.label}): ${f.description}`).join("\n"),
  ].join("\n");

  const anthropic = getAnthropic();
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 8000,
    system,
    output_config: {
      format: { type: "json_schema", schema },
    },
    messages: [{ role: "user", content: userContent }],
  });

  const text = response.content.find((b) => b.type === "text");
  if (!text || text.type !== "text") {
    throw new Error("LLM returned no text content");
  }
  const parsed = JSON.parse(text.text) as Record<string, unknown>;

  const values: FrameworkValues = {};
  for (const f of fields) {
    const raw = parsed[f.id];
    if (f.type === "list") {
      values[f.id] = Array.isArray(raw)
        ? raw.map((x) => String(x))
        : raw
          ? [String(raw)]
          : [];
    } else {
      values[f.id] = raw == null ? "" : String(raw);
    }
  }

  return { frameworkId: edge.target.frameworkId, values };
}
