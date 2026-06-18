import type { Framework } from "@/engine/types";

export const leanCanvas: Framework = {
  id: "lean_canvas",
  name: "Lean Canvas",
  description: "ビジネスモデルを1枚で俯瞰する9マスのフレームワーク。",
  fields: [
    { id: "problem", label: "課題", description: "解決すべき上位の課題", type: "list" },
    {
      id: "existing_alternatives",
      label: "既存の代替品",
      description: "顧客が今使っている代替手段",
      type: "list",
    },
    {
      id: "customer_segments",
      label: "顧客セグメント",
      description: "ターゲットとなる顧客層",
      type: "list",
    },
    {
      id: "early_adopters",
      label: "アーリーアダプター",
      description: "最初に飛びつく顧客の特徴",
      type: "text",
    },
    {
      id: "uvp",
      label: "独自の価値提案",
      description: "他と違う、注目に値する明快なメッセージ",
      type: "text",
    },
    { id: "solution", label: "ソリューション", description: "課題への解決策", type: "list" },
    { id: "channels", label: "チャネル", description: "顧客への到達経路", type: "list" },
    {
      id: "revenue_streams",
      label: "収益の流れ",
      description: "どのように収益を得るか",
      type: "list",
    },
    {
      id: "cost_structure",
      label: "コスト構造",
      description: "主要なコスト項目",
      type: "list",
    },
    {
      id: "key_metrics",
      label: "主要指標",
      description: "計測すべき重要な活動指標",
      type: "list",
    },
    {
      id: "unfair_advantage",
      label: "圧倒的な優位性",
      description: "簡単に真似できない強み",
      type: "text",
    },
  ],
  // Lean Canvas は伝統的な配置をグリッドで近似する。
  layout: {
    type: "grid",
    columns: 5,
    cells: [
      { fieldId: "problem", rowSpan: 2 },
      { fieldId: "solution" },
      { fieldId: "uvp", rowSpan: 2 },
      { fieldId: "unfair_advantage" },
      { fieldId: "customer_segments", rowSpan: 2 },
      { fieldId: "key_metrics" },
      { fieldId: "channels" },
      { fieldId: "existing_alternatives" },
      { fieldId: "early_adopters" },
      { fieldId: "cost_structure", colSpan: 2 },
      { fieldId: "revenue_streams", colSpan: 3 },
    ],
  },
};
