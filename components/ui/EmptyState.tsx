import { ReactNode } from "react";
import { Sprout } from "lucide-react";

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="rounded-3xl border border-moss/10 bg-white/80 p-10 text-center shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-[#17231a]/75">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-moss/10 text-moss">
        <Sprout size={28} />
      </div>
      <h2 className="mt-5 text-2xl font-semibold">{title}</h2>
      <p className="mx-auto mt-3 max-w-md leading-7 text-ink/62 dark:text-mist/62">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
