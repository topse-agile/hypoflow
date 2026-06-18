import type { Framework } from "@/engine/types";

export const persona: Framework = {
  id: "persona",
  name: "ペルソナ",
  description: "代表的な顧客像を具体化する。",
  fields: [
    { id: "name", label: "名前・属性", description: "名前、年齢、職業などの属性", type: "text" },
    {
      id: "behavior",
      label: "行動特性・価値観",
      description: "日常の行動パターンや大切にしている価値観",
      type: "markdown",
    },
    {
      id: "context",
      label: "課題が発生するシーン",
      description: "どんな状況で課題に直面するか",
      type: "markdown",
    },
    {
      id: "tools",
      label: "よく使うツール・情報源",
      description: "普段使うサービスや情報の入手先",
      type: "list",
    },
    {
      id: "goal",
      label: "ゴール・モチベーション",
      description: "達成したいことや動機",
      type: "markdown",
    },
  ],
  layout: {
    type: "column",
    fields: ["name", "behavior", "context", "tools", "goal"],
  },
};
