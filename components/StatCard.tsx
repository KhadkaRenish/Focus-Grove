import { ReactNode } from "react";

export function StatCard({ label, value, icon }: { label: string; value: string | number; icon?: ReactNode }) {
  return (
    <div className="rounded-3xl border border-moss/10 bg-white/80 p-5 shadow-soft backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-glow dark:border-white/10 dark:bg-[#17231a]/75">
      <div className="flex items-center justify-between text-muted dark:text-mist/65">
        <span className="text-sm font-medium">{label}</span>
        {icon && <span className="grid h-9 w-9 place-items-center rounded-2xl bg-softgreen text-moss dark:bg-white/10 dark:text-mist">{icon}</span>}
      </div>
      <div className="mt-4 text-3xl font-bold tracking-normal text-ink dark:text-mist">{value}</div>
    </div>
  );
}
