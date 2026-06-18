import type { LayoutProps } from "./types";
import { ColumnLayout } from "./ColumnLayout";
import { TwoBlockLayout } from "./TwoBlockLayout";
import { GridLayout } from "./GridLayout";

// Pick the layout component for a framework. "custom" layouts would register a
// React component by name here (Level 2 extension in SPEC.md); we fall back to a
// column layout if the named component isn't registered.
const CUSTOM_COMPONENTS: Record<string, (p: LayoutProps) => JSX.Element> = {};

export function FrameworkLayout(props: LayoutProps) {
  const { layout } = props.framework;
  switch (layout.type) {
    case "two-block":
      return <TwoBlockLayout {...props} />;
    case "grid":
      return <GridLayout {...props} />;
    case "column":
      return <ColumnLayout {...props} />;
    case "custom": {
      const Comp = CUSTOM_COMPONENTS[layout.component];
      return Comp ? <Comp {...props} /> : <ColumnLayout {...props} />;
    }
    default:
      return <ColumnLayout {...props} />;
  }
}
