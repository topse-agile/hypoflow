// Core type definitions for the hypoflow engine.
// A "framework" is a set of fields (graph nodes) + a layout + optional rules.
// Edges connect fields across frameworks and carry an LLM transformation prompt.

export type FieldType = "text" | "list" | "markdown";

export type Field = {
  id: string;
  label: string;
  description: string;
  type: FieldType;
};

export type LayoutDef =
  | { type: "grid"; columns: number; cells: CellMapping[] }
  | { type: "two-block"; left: string[]; right: string[] }
  | { type: "column"; fields: string[] }
  | { type: "custom"; component: string };

export type CellMapping = {
  fieldId: string;
  // optional grid spans (1-based), default 1
  colSpan?: number;
  rowSpan?: number;
};

// An internal-consistency rule for a single framework. Checked by the LLM.
export type Rule = {
  id: string;
  description: string;
  // fields participating in the rule; "*" means the whole framework
  fields: string[];
};

export type Framework = {
  id: string;
  name: string;
  description?: string;
  fields: Field[];
  layout: LayoutDef;
  validations?: Rule[];
};

export type FieldRef = {
  frameworkId: string;
  fieldId: string | "*"; // "*" references all fields of the framework
};

export type Edge = {
  id: string;
  label: string;
  sources: FieldRef[]; // input nodes (may span frameworks)
  target: FieldRef; // output node(s)
  prompt: string; // LLM transformation prompt (supports {{frameworkId.fieldId}})
};

// Runtime value of a single framework instance within a journey.
// Each field maps to either a string (text/markdown) or string[] (list).
export type FieldValue = string | string[];
export type FrameworkValues = Record<string, FieldValue>;

// journeyId -> per-framework values, keyed by frameworkId.
export type JourneyState = {
  freeText?: string;
  nodes: Record<string, FrameworkValues>;
};
