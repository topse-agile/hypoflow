import type { LayoutProps } from "./types";

export function ColumnLayout({ framework, renderField }: LayoutProps) {
  const fields =
    framework.layout.type === "column"
      ? framework.layout.fields
      : framework.fields.map((f) => f.id);

  return (
    <div className="flex flex-col gap-4">
      {fields.map((fid) => (
        <div key={fid}>{renderField(fid)}</div>
      ))}
    </div>
  );
}
