"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, CalendarDays, Clock3, Columns3, History, Home, Leaf, NotebookTabs, Settings, Sprout } from "lucide-react";
import clsx from "clsx";
import { CommandPalette } from "@/components/CommandPalette";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/timer", label: "Timer", icon: Clock3 },
  { href: "/tasks", label: "Tasks", icon: Columns3 },
  { href: "/daily-plan", label: "Daily Plan", icon: CalendarDays },
  { href: "/weekly-review", label: "Weekly", icon: NotebookTabs },
  { href: "/forest", label: "Forest", icon: Sprout },
  { href: "/history", label: "History", icon: History },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLanding = pathname === "/";

  if (isLanding) return <>{children}<CommandPalette /></>;

  return (
    <div className="focus-surface min-h-screen text-ink dark:text-mist">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-moss/10 bg-white/68 p-5 shadow-soft backdrop-blur-2xl dark:border-white/10 dark:bg-[#142016]/82 lg:block">
        <Link href="/" className="flex items-center gap-3 text-xl font-semibold text-ink dark:text-mist">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-moss text-white shadow-glow">
            <Leaf size={20} />
          </span>
          Focus Grove
        </Link>
        <nav className="mt-10 space-y-2">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
              className={clsx(
                  "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition",
                  active
                    ? "bg-moss text-white shadow-soft"
                    : "text-muted hover:bg-softgreen/80 hover:text-ink dark:text-mist/70 dark:hover:bg-white/10 dark:hover:text-white"
                )}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="pb-24 lg:ml-64 lg:pb-0">{children}</main>
      <CommandPalette />
      <nav className="fixed inset-x-3 bottom-3 z-40 flex gap-1 overflow-x-auto rounded-3xl border border-moss/10 bg-white/88 p-2 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-[#142016]/90 lg:hidden" aria-label="Mobile navigation">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              className={clsx("grid min-w-12 place-items-center rounded-2xl py-3", active ? "bg-moss text-white" : "text-muted dark:text-mist/70")}
            >
              <Icon size={19} />
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
