import type { Edge } from "@/engine/types";

// The built-in default journey (SPEC.md "組み込みエッジ").
//   [free text] -> vpc -> lean_canvas -> (vpc + lean_canvas) -> persona
// Cross-framework consistency between vpc × lean_canvas × persona is handled by
// engine/validator.checkConsistency rather than a value-producing edge.

export const freeTextToVpc: Edge = {
  id: "free_text_to_vpc",
  label: "自由記述から VPC を生成",
  sources: [{ frameworkId: "free_text", fieldId: "*" }],
  target: { frameworkId: "vpc", fieldId: "*" },
  prompt: `次の事業アイデアの自由記述をもとに、Value Proposition Canvas の叩き台を作成してください。
顧客側（Customer Jobs / Pains / Gains）と価値提案側（Products & Services / Pain Relievers / Gain Creators）が
互いに対応するように整理してください。

事業アイデア:
{{free_text.*}}`,
};

export const vpcToLeanCanvas: Edge = {
  id: "vpc_to_lean_canvas",
  label: "VPC から Lean Canvas を生成",
  sources: [{ frameworkId: "vpc", fieldId: "*" }],
  target: { frameworkId: "lean_canvas", fieldId: "*" },
  prompt: `上記の Value Proposition Canvas をもとに、Lean Canvas の叩き台を作成してください。
VPC の Pains を「課題」に、価値提案を「独自の価値提案」「ソリューション」に反映させ、
顧客セグメントやチャネル、収益の流れまで一貫性をもって埋めてください。`,
};

export const toPersona: Edge = {
  id: "vpc_lean_to_persona",
  label: "VPC + Lean Canvas からペルソナを生成",
  sources: [
    { frameworkId: "vpc", fieldId: "*" },
    { frameworkId: "lean_canvas", fieldId: "*" },
  ],
  target: { frameworkId: "persona", fieldId: "*" },
  prompt: `上記の VPC と Lean Canvas をもとに、最も検証すべきアーリーアダプター像を1人のペルソナとして具体化してください。
名前や属性は仮で構いませんが、行動特性・課題が発生するシーン・ゴールが Lean Canvas の顧客セグメントと
矛盾しないようにしてください。`,
};

// Extension edge example (SPEC.md): Lean Canvas + persona -> interview script.
export const toProblemInterview: Edge = {
  id: "to_problem_interview",
  label: "課題インタビュースクリプト生成",
  sources: [
    { frameworkId: "lean_canvas", fieldId: "problem" },
    { frameworkId: "lean_canvas", fieldId: "customer_segments" },
    { frameworkId: "persona", fieldId: "*" },
  ],
  target: { frameworkId: "problem_interview", fieldId: "*" },
  prompt: `{{persona.name}}（{{persona.behavior}}）へのインタビューを想定し、
{{lean_canvas.problem}} に関する課題インタビュースクリプトを作成してください。
誘導的にならず、実際の行動や過去の経験を引き出すオープンな質問にしてください。`,
};

export const DEFAULT_JOURNEY: Edge[] = [
  freeTextToVpc,
  vpcToLeanCanvas,
  toPersona,
  toProblemInterview,
];
