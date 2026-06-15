import { FocusSession } from "@/lib/types";

const dayFormatter = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });

export function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function daysAgo(days: number) {
  const date = startOfDay(new Date());
  date.setDate(date.getDate() - days);
  return date;
}

export function formatDateTime(value?: string) {
  if (!value) return "Not finished";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

export function formatDay(value: string | Date) {
  return dayFormatter.format(typeof value === "string" ? new Date(value) : value);
}

export function sessionDay(session: FocusSession) {
  return startOfDay(new Date(session.completedAt || session.startedAt)).toISOString();
}

export function minutesLabel(minutes: number) {
  return `${minutes} min`;
}
