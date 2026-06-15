"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Command, Search } from "lucide-react";
import { useFocusStore } from "@/lib/store";
import { WorkMode, workModes } from "@/lib/types";

const actions = [
  { label: "Start Pomodoro", href: "/timer" },
  { label: "Add Task", href: "/tasks" },
  { label: "Open Forest", href: "/forest" },
  { label: "Open Analytics", href: "/analytics" },
  { label: "Open Daily Plan", href: "/daily-plan" },
  { label: "Open Settings", href: "/settings" }
];

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const updateSettings = useFocusStore((state) => state.updateSettings);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const filtered = useMemo(() => actions.filter((action) => action.label.toLowerCase().includes(query.toLowerCase())), [query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-ink/35 p-4 backdrop-blur-sm" onClick={() => setOpen(false)}>
      <div className="mx-auto mt-24 w-full max-w-2xl rounded-lg bg-mist p-4 shadow-soft dark:bg-[#172018]" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-center gap-3 rounded-lg bg-white/80 px-4 py-3 dark:bg-white/10">
          <Search size={18} className="text-moss" />
          <input autoFocus className="w-full bg-transparent outline-none" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search actions or switch work mode" />
          <Command size={17} className="text-ink/40 dark:text-mist/50" />
        </div>
        <div className="mt-3 grid gap-2">
          {filtered.map((action) => (
            <button key={action.href} className="rounded-lg px-4 py-3 text-left font-semibold transition hover:bg-white/80 dark:hover:bg-white/10" onClick={() => { router.push(action.href); setOpen(false); }}>
              {action.label}
            </button>
          ))}
          <div className="mt-2 border-t border-ink/10 pt-3 dark:border-white/10">
            <p className="px-4 pb-2 text-xs font-semibold uppercase tracking-[0.18em] text-moss">Switch Work Mode</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {workModes.map((mode) => (
                <button key={mode} className="rounded-lg px-4 py-2 text-left text-sm font-semibold transition hover:bg-white/80 dark:hover:bg-white/10" onClick={() => { updateSettings({ activeWorkMode: mode as WorkMode }); router.push("/timer"); setOpen(false); }}>
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
