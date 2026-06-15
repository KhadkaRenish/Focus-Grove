"use client";

import { ReactNode, useEffect } from "react";
import { useFocusStore } from "@/lib/store";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useFocusStore((state) => state.settings.theme);

  useEffect(() => {
    const root = document.documentElement;
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const dark = theme === "dark" || (theme === "system" && systemDark);
    root.classList.toggle("dark", dark);
  }, [theme]);

  return children;
}
