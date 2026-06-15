import clsx from "clsx";

export function Progress({ value, className }: { value: number; className?: string }) {
  const width = Math.max(0, Math.min(100, value));
  return (
    <div className={clsx("h-3 overflow-hidden rounded-full bg-moss/15", className)}>
      <div className="h-full rounded-full bg-moss transition-[width] duration-500 ease-out" style={{ width: `${width}%` }} />
    </div>
  );
}
