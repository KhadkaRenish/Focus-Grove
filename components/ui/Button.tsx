import { ButtonHTMLAttributes, ReactNode } from "react";
import clsx from "clsx";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

export function Button({ children, className, variant = "primary", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode; variant?: ButtonVariant }) {
  return (
    <button
      className={clsx(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl px-5 py-3 font-medium transition focus-visible:ring-4 focus-visible:ring-moss/20 disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" && "bg-moss text-white shadow-soft hover:-translate-y-0.5 hover:bg-[#3f693d] hover:shadow-lg",
        variant === "secondary" && "border border-ink/10 bg-white/70 text-ink hover:-translate-y-0.5 hover:bg-white hover:shadow-md dark:border-white/10 dark:bg-white/10 dark:text-mist dark:hover:bg-white/15",
        variant === "ghost" && "bg-transparent text-ink/70 hover:bg-white/65 hover:text-ink dark:text-mist/70 dark:hover:bg-white/10 dark:hover:text-mist",
        variant === "danger" && "bg-[#9b4d3d] text-white shadow-soft hover:-translate-y-0.5 hover:bg-[#803f32]",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
