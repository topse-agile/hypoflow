// Graph definition & dependency resolution.
//
// Frameworks are nodes-of-nodes; edges connect them. This module knows how to:
//  - look up frameworks/edges from the registry
//  - decide whether an edge is "runnable" (all its source fields have values)
//  - topologically order edges along a journey
//  - resolve {{frameworkId.fieldId}} template variables

import type {
  Edge,
  Field,
  FieldRef,
  Framework,
  FrameworkValues,
  JourneyState,
} from "./types";

export type Registry = {
  frameworks: Record<string, Framework>;
  edges: Edge[];
};

export function getFramework(reg: Registry, id: string): Framework {
  const fw = reg.frameworks[id];
  if (!fw) throw new Error(`Unknown framework: ${id}`);
  return fw;
}

export function getField(fw: Framework, fieldId: string): Field {
  const f = fw.fields.find((x) => x.id === fieldId);
  if (!f) throw new Error(`Unknown field ${fieldId} in framework ${fw.id}`);
  return f;
}

// Expand a FieldRef into the concrete field ids it points to.
export function expandRef(reg: Registry, ref: FieldRef): string[] {
  const fw = getFramework(reg, ref.frameworkId);
  if (ref.fieldId === "*") return fw.fields.map((f) => f.id);
  return [ref.fieldId];
}

function hasValue(v: unknown): boolean {
  if (v == null) return false;
  if (Array.isArray(v)) return v.some((x) => String(x).trim().length > 0);
  return String(v).trim().length > 0;
}

// An edge is runnable when every framework referenced by its sources exists in
// the journey state and at least one referenced field carries a value.
export function isEdgeRunnable(
  reg: Registry,
  edge: Edge,
  state: JourneyState,
): boolean {
  return edge.sources.every((ref) => {
    if (ref.frameworkId === "free_text") {
      return hasValue(state.freeText);
    }
    const values = state.nodes[ref.frameworkId];
    if (!values) return false;
    const fieldIds = expandRef(reg, ref);
    return fieldIds.some((fid) => hasValue(values[fid]));
  });
}

// Edges whose target framework is `frameworkId`.
export function edgesProducing(reg: Registry, frameworkId: string): Edge[] {
  return reg.edges.filter((e) => e.target.frameworkId === frameworkId);
}

// Topologically order edges so producers run before consumers.
// Cycles are tolerated (remaining edges are appended in declaration order).
export function orderEdges(reg: Registry): Edge[] {
  const remaining = [...reg.edges];
  const ordered: Edge[] = [];
  const produced = new Set<string>(["free_text"]);

  let progress = true;
  while (remaining.length && progress) {
    progress = false;
    for (let i = 0; i < remaining.length; i++) {
      const edge = remaining[i];
      const ready = edge.sources.every((s) => produced.has(s.frameworkId));
      if (ready) {
        ordered.push(edge);
        produced.add(edge.target.frameworkId);
        remaining.splice(i, 1);
        progress = true;
        break;
      }
    }
  }
  return [...ordered, ...remaining];
}

// Render a value for use in a prompt template.
export function renderValue(v: unknown): string {
  if (v == null) return "";
  if (Array.isArray(v)) return v.map((x) => `- ${x}`).join("\n");
  return String(v);
}

const TEMPLATE_RE = /\{\{\s*([a-zA-Z0-9_]+)\.([a-zA-Z0-9_]+)\s*\}\}/g;

// Replace {{frameworkId.fieldId}} occurrences using the journey state.
export function resolveTemplate(
  template: string,
  state: JourneyState,
): string {
  return template.replace(TEMPLATE_RE, (_match, fw: string, field: string) => {
    if (fw === "free_text") return renderValue(state.freeText);
    const values = state.nodes[fw];
    if (!values) return "";
    return renderValue(values[field]);
  });
}

// Build a readable dump of all the source values feeding an edge — used to give
// the model full context beyond whatever the author put in the prompt template.
export function describeSources(
  reg: Registry,
  edge: Edge,
  state: JourneyState,
): string {
  const blocks: string[] = [];
  for (const ref of edge.sources) {
    if (ref.frameworkId === "free_text") {
      blocks.push(`# 自由記述\n${renderValue(state.freeText)}`);
      continue;
    }
    const fw = getFramework(reg, ref.frameworkId);
    const values: FrameworkValues = state.nodes[ref.frameworkId] ?? {};
    const fieldIds = expandRef(reg, ref);
    const lines = fieldIds
      .map((fid) => {
        const field = getField(fw, fid);
        const val = renderValue(values[fid]).trim();
        if (!val) return null;
        return `## ${field.label}\n${val}`;
      })
      .filter(Boolean);
    if (lines.length) blocks.push(`# ${fw.name}\n${lines.join("\n\n")}`);
  }
  return blocks.join("\n\n");
}
