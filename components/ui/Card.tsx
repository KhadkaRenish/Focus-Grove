import { HTMLAttributes, ReactNode } from "react";
import clsx from "clsx";

export function Card({ children, className, ...props }: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div className={clsx("glass-card p-6", className)} {...props}>
      {children}
    </div>
  );
}
