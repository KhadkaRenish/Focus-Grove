import { ReactNode } from "react";

export function PageHeader({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-moss">{eyebrow}</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-normal md:text-5xl">{title}</h1>
      </div>
      {children}
    </div>
  );
}
