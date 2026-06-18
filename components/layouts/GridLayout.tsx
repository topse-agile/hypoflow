import type { CellMapping } from "@/engine/types";
import type { LayoutProps } from "./types";

export function GridLayout({ framework, renderField }: LayoutProps) {
  const layout = framework.layout;
  const columns = layout.type === "grid" ? layout.columns : 1;
  const cells: CellMapping[] =
    layout.type === "grid"
      ? layout.cells
      : framework.fields.map((f) => ({ fieldId: f.id }));

  return (
    <div
      className="grid gap-3"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {cells.map((cell) => (
        <div
          key={cell.fieldId}
          style={{
            gridColumn: cell.colSpan ? `span ${cell.colSpan}` : undefined,
            gridRow: cell.rowSpan ? `span ${cell.rowSpan}` : undefined,
          }}
        >
          {renderField(cell.fieldId)}
        </div>
      ))}
    </div>
  );
}
