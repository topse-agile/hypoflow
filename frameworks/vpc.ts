import type { Framework } from "@/engine/types";

export const vpc: Framework = {
  id: "vpc",
  name: "Value Proposition Canvas",
  description: "顧客のジョブ・ペイン・ゲインと、価値提案を対応づける。",
  fields: [
    {
      id: "customer_jobs",
      label: "Customer Jobs",
      description: "顧客が片付けようとしている用事・タスク・課題",
      type: "list",
    },
    {
      id: "pains",
      label: "Pains",
      description: "顧客が感じている痛み・障害・リスク",
      type: "list",
    },
    {
      id: "gains",
      label: "Gains",
      description: "顧客が望む成果・利益・うれしさ",
      type: "list",
    },
    {
      id: "products_services",
      label: "Products & Services",
      description: "提供する製品・サービス",
      type: "list",
    },
    {
      id: "pain_relievers",
      label: "Pain Relievers",
      description: "顧客のペインを和らげる仕組み",
      type: "list",
    },
    {
      id: "gain_creators",
      label: "Gain Creators",
      description: "顧客のゲインを生み出す仕組み",
      type: "list",
    },
  ],
  layout: {
    type: "two-block",
    left: ["customer_jobs", "pains", "gains"],
    right: ["products_services", "pain_relievers", "gain_creators"],
  },
  validations: [
    {
      id: "pains-relievers-match",
      description: "Pains と Pain Relievers が対応しているか",
      fields: ["pains", "pain_relievers"],
    },
    {
      id: "gains-creators-match",
      description: "Gains と Gain Creators が対応しているか",
      fields: ["gains", "gain_creators"],
    },
  ],
};
