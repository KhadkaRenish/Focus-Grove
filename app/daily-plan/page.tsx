"use client";

import { useMemo } from "react";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { isSameDay } from "@/lib/date";
import { useFocusStore } from "@/lib/store";

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export default function DailyPlanPage() {
  const date = todayKey();
  const plan = useFocusStore((state) => state.dailyPlans[date]);
  const updateDailyPlan = useFocusStore((state) => state.updateDailyPlan);
  const sessions = useFocusStore((state) => state.sessions);
  const tasks = useFocusStore((state) => state.tasks);
  const completedFocus = useMemo(() => sessions.filter((session) => session.status === "completed" && session.completedAt && isSameDay(new Date(session.completedAt), new Date())).reduce((sum, session) => sum + session.duration, 0), [sessions]);
  const current = plan || { date, priorities: ["", "", ""], plannedPomodoros: 0, estimatedFocusMinutes: 0, reflection: "", remainingTasks: "" };
  const remainingTasks = tasks.filter((task) => task.status !== "Done").length;

  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      <p className="text-sm font-semibold uppercase tracking-[0.22em] text-moss">Today&apos;s focus contract</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-normal">Daily Plan</h1>
      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <Metric label="Planned Pomodoros" value={current.plannedPomodoros} />
        <Metric label="Estimated focus" value={`${current.estimatedFocusMinutes} min`} />
        <Metric label="Completed focus" value={`${completedFocus} min`} />
      </section>
      <section className="glass-card mt-6 p-6">
        <div className="flex items-center gap-3 text-moss"><CalendarDays size={21} /><span className="font-semibold">{date}</span></div>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <h2 className="text-xl font-semibold">Top 3 priorities</h2>
            <div className="mt-3 space-y-3">
              {current.priorities.map((priority, index) => <input key={index} className="calm-field" value={priority} onChange={(event) => { const priorities = [...current.priorities]; priorities[index] = event.target.value; updateDailyPlan(date, { priorities }); }} placeholder={`Priority ${index + 1}`} />)}
            </div>
          </div>
          <div className="space-y-4">
            <label className="block text-sm font-semibold">Planned Pomodoro sessions<input className="calm-field mt-2" type="number" min={0} value={current.plannedPomodoros} onChange={(event) => updateDailyPlan(date, { plannedPomodoros: Number(event.target.value) })} /></label>
            <label className="block text-sm font-semibold">Estimated focus time<input className="calm-field mt-2" type="number" min={0} value={current.estimatedFocusMinutes} onChange={(event) => updateDailyPlan(date, { estimatedFocusMinutes: Number(event.target.value) })} /></label>
          </div>
          <label className="block text-sm font-semibold md:col-span-2">Remaining tasks<textarea className="calm-field mt-2 min-h-24" value={current.remainingTasks} onChange={(event) => updateDailyPlan(date, { remainingTasks: event.target.value })} placeholder={`${remainingTasks} tasks currently not done. Capture what should carry forward.`} /></label>
          <label className="block text-sm font-semibold md:col-span-2">End-of-day reflection<textarea className="calm-field mt-2 min-h-32" value={current.reflection} onChange={(event) => updateDailyPlan(date, { reflection: event.target.value })} placeholder="What moved, what stayed blocked, what deserves tomorrow's first Pomodoro?" /></label>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/timer" className="primary-button">Start planned focus</Link>
          <Link href="/tasks" className="secondary-button">Review remaining tasks</Link>
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded-3xl border border-moss/10 bg-white/80 p-5 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-[#17231a]/75"><p className="text-sm font-medium text-muted dark:text-mist/60">{label}</p><p className="mt-2 text-3xl font-semibold">{value}</p></div>;
}
