import type { ReactNode } from "react";
import type { Framework } from "@/engine/types";

export type LayoutProps = {
  framework: Framework;
  // Render the cell for a given field id (label + editor/view).
  renderField: (fieldId: string) => ReactNode;
};
