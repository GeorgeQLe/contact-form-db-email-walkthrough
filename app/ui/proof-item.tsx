import { ReactNode } from "react";

export function ProofItem({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-4">
      <div className="flex items-center gap-3 text-base font-semibold text-slate-900">
        {icon}
        <span>{label}</span>
      </div>
      <p className="mt-2 wrap-break-words font-mono text-base text-slate-600">
        {value}
      </p>
    </div>
  );
};