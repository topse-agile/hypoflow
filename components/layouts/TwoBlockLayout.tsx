import type { LayoutProps } from "./types";

export function TwoBlockLayout({ framework, renderField }: LayoutProps) {
  const layout = framework.layout;
  const left = layout.type === "two-block" ? layout.left : [];
  const right = layout.type === "two-block" ? layout.right : [];

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="flex flex-col gap-4">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          顧客
        </div>
        {left.map((fid) => (
          <div key={fid}>{renderField(fid)}</div>
        ))}
      </div>
      <div className="flex flex-col gap-4">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          価値提案
        </div>
        {right.map((fid) => (
          <div key={fid}>{renderField(fid)}</div>
        ))}
      </div>
    </div>
  );
}
