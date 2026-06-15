import { HTMLAttributes, ReactNode } from "react";
import clsx from "clsx";

export function Badge({ children, className, ...props }: HTMLAttributes<HTMLSpanElement> & { children: ReactNode }) {
  return (
    <span className={clsx("inline-flex items-center rounded-full bg-moss/10 px-3 py-1 text-xs font-semibold text-moss", className)} {...props}>
      {children}
    </span>
  );
}
