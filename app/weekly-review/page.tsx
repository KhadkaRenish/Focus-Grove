"use client";

import { useMemo } from "react";
import { formatDay } from "@/lib/date";
import { completedSessions } from "@/lib/metrics";
import { useFocusStore } from "@/lib/store";
import { WorkMode } from "@/lib/types";

function weekKey() {
  const now = new Date();
  const first = new Date(now);
  first.setDate(now.getDate() - now.getDay());
  return first.toISOString().slice(0, 10);
}

export default function WeeklyReviewPage() {
  const sessions = useFocusStore((state) => state.sessions);
  const tasks = useFocusStore((state) => state.tasks);
  const note = useFocusStore((state) => state.weeklyNotes[weekKey()] || "");
  const updateWeeklyNote = useFocusStore((state) => state.updateWeeklyNote);
  const completed = useMemo(() => {
    const start = new Date(weekKey());
    return completedSessions(sessions).filter((session) => session.completedAt && new Date(session.completedAt) >= start);
  }, [sessions]);
  const hours = (completed.reduce((sum, session) => sum + session.duration, 0) / 60).toFixed(1);
  const modeCounts = completed.reduce<Record<string, number>>((acc, session) => ({ ...acc, [session.workMode]: (acc[session.workMode] || 0) + session.duration }), {});
  const mostProductiveMode = Object.entries(modeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] as WorkMode | undefined;
  const treeCounts = completed.reduce<Record<string, number>>((acc, session) => ({ ...acc, [session.treeType]: (acc[session.treeType] || 0) + 1 }), {});
  const mostUsedTree = Object.entries(treeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "None yet";
  const dayCounts = completed.reduce<Record<string, number>>((acc, session) => {
    const key = new Date(session.completedAt || session.startedAt).toISOString().slice(0, 10);
    acc[key] = (acc[key] || 0) + session.duration;
    return acc;
  }, {});
  const bestDay = Object.entries(dayCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
  const doneTasks = tasks.filter((task) => task.status === "Done").length;
  const blockedTasks = tasks.filter((task) => task.status === "Blocked").length;

  return (
    <div className="mx-auto max-w-6xl px-5 py-8">
      <p className="text-sm font-semibold uppercase tracking-[0.22em] text-moss">Professional retrospective</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-normal">Weekly Review</h1>
      <section className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <ReviewCard label="Total focus hours" value={hours} />
        <ReviewCard label="Completed tasks" value={doneTasks} />
        <ReviewCard label="Most productive mode" value={mostProductiveMode || "None yet"} />
        <ReviewCard label="Most used tree" value={mostUsedTree} />
        <ReviewCard label="Best focus day" value={bestDay ? formatDay(bestDay) : "None yet"} />
        <ReviewCard label="Tasks moved to done" value={doneTasks} />
        <ReviewCard label="Blocked tasks" value={blockedTasks} />
        <ReviewCard label="Sessions completed" value={completed.length} />
      </section>
      <section className="glass-card mt-6 p-6">
        <h2 className="text-2xl font-semibold">Weekly notes</h2>
        <textarea className="calm-field mt-4 min-h-44" value={note} onChange={(event) => updateWeeklyNote(weekKey(), event.target.value)} placeholder="What did you finish, what stayed blocked, and what should next week protect time for?" />
        {completed.length === 0 && <div className="mt-5 rounded-3xl bg-white/70 p-6 text-center text-muted dark:bg-white/10 dark:text-mist/60">No weekly review data yet. Complete a few sessions and this page will become your professional recap.</div>}
      </section>
    </div>
  );
}

function ReviewCard({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded-3xl border border-moss/10 bg-white/80 p-5 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-[#17231a]/75"><p className="text-sm font-medium text-muted dark:text-mist/60">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></div>;
}
