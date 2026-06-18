"use client";

import type { Field, FieldValue } from "@/engine/types";

type Props = {
  field: Field;
  value: FieldValue | undefined;
  onChange: (v: FieldValue) => void;
  readOnly?: boolean;
};

// One editable framework field. List fields are edited one item per line.
export function FieldCell({ field, value, onChange, readOnly }: Props) {
  const isList = field.type === "list";
  const text = isList
    ? (Array.isArray(value) ? value : value ? [String(value)] : []).join("\n")
    : value == null
      ? ""
      : String(value);

  const handle = (v: string) => {
    if (isList) {
      onChange(v.split("\n").map((s) => s.trim()).filter((s) => s.length > 0));
    } else {
      onChange(v);
    }
  };

  return (
    <label className="flex h-full flex-col gap-1 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      <span className="text-sm font-semibold text-ink">{field.label}</span>
      <span className="text-[11px] leading-tight text-slate-400">
        {field.description}
      </span>
      <textarea
        className="mt-1 min-h-[72px] flex-1 resize-y rounded border border-slate-200 bg-slate-50 p-2 text-sm text-ink focus:border-slate-400 focus:outline-none disabled:bg-slate-100"
        value={text}
        readOnly={readOnly}
        disabled={readOnly}
        placeholder={isList ? "1行に1項目" : ""}
        onChange={(e) => handle(e.target.value)}
      />
    </label>
  );
}
