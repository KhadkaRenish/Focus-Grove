"use client";

import Link from "next/link";
import { ArrowRight, Award, CalendarDays, CheckCircle2, Clock3, Flame, Play, Sprout, Trees } from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { TreeArt } from "@/components/TreeArt";
import { formatDateTime, isSameDay } from "@/lib/date";
import { completedSessions, currentStreak, todaysSessions } from "@/lib/metrics";
import { getAchievements } from "@/lib/productivity";
import { useFocusStore } from "@/lib/store";
import { WorkMode, workModes } from "@/lib/types";
import { workModeConfigs } from "@/lib/workModes";

export default function DashboardPage() {
  const sessions = useFocusStore((state) => state.sessions);
  const tasks = useFocusStore((state) => state.tasks);
  const activeWorkMode = useFocusStore((state) => state.settings.activeWorkMode);
  const updateSettings = useFocusStore((state) => state.updateSettings);
  const completed = completedSessions(sessions);
  const today = todaysSessions(sessions);
  const recent = completed.slice(0, 4);
  const activeConfig = workModeConfigs[activeWorkMode];
  const achievements = getAchievements(sessions);
  const openRoleTasks = tasks.filter((task) => task.workMode === activeWorkMode && task.status !== "Done");
  const topTasks = tasks.filter((task) => task.status !== "Done").slice(0, 3);
  const todayMinutes = today.reduce((sum, item) => sum + item.duration, 0);
  const weekBars = Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setDate(day.getDate() - (6 - index));
    const minutes = completed
      .filter((session) => session.completedAt && isSameDay(new Date(session.completedAt), day))
      .reduce((sum, session) => sum + session.duration, 0);
    return {
      key: day.toISOString().slice(0, 10),
      day: day.toLocaleDateString("en", { weekday: "short" }).slice(0, 1),
      minutes
    };
  });
  const maxWeekMinutes = Math.max(60, ...weekBars.map((item) => item.minutes));

  return (
    <div className="mx-auto max-w-7xl px-5 py-8">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-moss">Focus Grove Workspace</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-normal md:text-5xl">Dashboard</h1>
          <p className="mt-3 max-w-2xl text-muted">Plan calm work, start focused sessions, and watch your progress grow into a professional forest.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <select className="calm-field max-w-64" value={activeWorkMode} onChange={(event) => updateSettings({ activeWorkMode: event.target.value as WorkMode })}>{workModes.map((mode) => <option key={mode}>{mode}</option>)}</select>
          <Link href="/timer" className="primary-button">Start Focus <ArrowRight size={18} /></Link>
        </div>
      </div>

      <section className="mt-8 grid gap-6 xl:grid-cols-[1.25fr_.75fr]">
        <div className="glass-card overflow-hidden p-0">
          <div className="grid gap-6 p-6 lg:grid-cols-[1fr_280px] lg:p-8">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-moss">Welcome back</p>
              <h2 className="mt-3 text-3xl font-semibold md:text-4xl">Grow today&apos;s focus with {activeWorkMode.toLowerCase()} mode.</h2>
              <p className="mt-4 max-w-xl leading-7 text-muted">You have completed {today.length} Pomodoros today for {todayMinutes} focused minutes. Keep the next session small, clear, and protected.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/timer" className="primary-button"><Play size={18} />Start Pomodoro</Link>
                <Link href="/daily-plan" className="secondary-button"><CalendarDays size={18} />Daily Plan</Link>
              </div>
            </div>
            <div className="rounded-3xl bg-gradient-to-b from-white to-softgreen p-5 dark:from-white/10 dark:to-white/5">
              <TreeArt type={activeConfig.rewardTree} progress={76} size="md" />
              <p className="mt-2 text-center text-sm font-medium text-moss">{activeConfig.rewardTree}</p>
            </div>
          </div>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted">Today&apos;s focus summary</p>
              <h2 className="mt-1 text-2xl font-semibold">{todayMinutes} minutes</h2>
            </div>
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-softgreen text-moss dark:bg-white/10"><Clock3 size={22} /></span>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <MiniMetric label="Pomodoros" value={today.length} />
            <MiniMetric label="Open tasks" value={openRoleTasks.length} />
          </div>
          <div className="mt-5 rounded-3xl bg-softgreen/70 p-4 dark:bg-white/10">
            <p className="text-sm font-medium text-muted">Role helper</p>
            <p className="mt-1 text-sm text-ink dark:text-mist">{activeConfig.helperTitle}</p>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Pomodoros today" value={today.length} icon={<CheckCircle2 size={18} />} />
        <StatCard label="Focus minutes today" value={todayMinutes} icon={<Clock3 size={18} />} />
        <StatCard label="Current streak" value={`${currentStreak(sessions)} days`} icon={<Flame size={18} />} />
        <StatCard label="Trees planted" value={completed.length} icon={<Trees size={18} />} />
        <StatCard label="Tasks completed" value={completed.length} icon={<Sprout size={18} />} />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[.85fr_1.15fr]">
        <div className="glass-card p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-muted">Weekly focus</p>
              <h2 className="mt-1 text-2xl font-semibold">Mini chart</h2>
            </div>
            <Link href="/analytics" className="text-sm font-medium text-moss">View analytics</Link>
          </div>
          <div className="mt-6 flex h-44 items-end gap-3 rounded-3xl bg-white/65 p-4 dark:bg-white/10">
            {weekBars.map((bar) => (
              <div key={bar.key} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex h-28 w-full items-end rounded-full bg-softgreen dark:bg-white/10">
                  <div className="w-full rounded-full bg-moss shadow-glow transition-all" style={{ height: `${Math.max(8, (bar.minutes / maxWeekMinutes) * 100)}%` }} />
                </div>
                <span className="text-xs font-medium text-muted">{bar.day}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted">Today&apos;s top 3 tasks</p>
              <h2 className="mt-1 text-2xl font-semibold">Next focus candidates</h2>
            </div>
            <Link href="/tasks" className="secondary-button px-4 py-2">Task board</Link>
          </div>
          <div className="mt-5 grid gap-3">
            {topTasks.length === 0 ? (
              <div className="rounded-3xl bg-white/65 p-6 text-center text-muted dark:bg-white/10">Create your first task and turn it into a tree.</div>
            ) : (
              topTasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between gap-4 rounded-3xl bg-white/65 p-4 dark:bg-white/10">
                  <div>
                    <h3 className="font-semibold">{task.title}</h3>
                    <p className="mt-1 text-sm text-muted">{task.workMode} • {task.status} • estimate {task.estimatedPomodoros}</p>
                  </div>
                  <span className="rounded-full bg-softgreen px-3 py-1 text-xs font-medium text-moss dark:bg-white/10 dark:text-mist">{task.category}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="glass-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted">Recent sessions</p>
              <h2 className="mt-1 text-2xl font-semibold">Completed task trees</h2>
            </div>
            <Link href="/forest" className="text-sm font-medium text-moss">View forest</Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {recent.length === 0 ? (
              <div className="col-span-full rounded-3xl bg-white/65 p-8 text-center text-muted dark:bg-white/10">Complete your first Pomodoro to plant a tree here.</div>
            ) : (
              recent.map((session) => (
                <div key={session.id} className="rounded-3xl bg-white/65 p-4 transition hover:-translate-y-1 hover:shadow-soft dark:bg-white/10">
                  <TreeArt type={session.treeType} progress={100} size="sm" />
                  <h3 className="mt-2 truncate font-semibold">{session.taskName}</h3>
                  <p className="text-sm text-muted">{session.workMode} • {session.duration} min • {formatDateTime(session.completedAt)}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-softgreen text-moss dark:bg-white/10"><Award size={22} /></span>
            <div>
              <p className="text-sm font-medium text-muted">Achievement badges</p>
              <h2 className="text-2xl font-semibold">Momentum rewards</h2>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {achievements.length === 0 ? (
              <div className="rounded-3xl bg-white/65 p-6 text-muted dark:bg-white/10">No badges yet. Complete your first professional focus session to unlock one.</div>
            ) : (
              achievements.map((badge) => <span key={badge} className="rounded-full bg-softgreen px-4 py-2 text-sm font-medium text-moss dark:bg-white/10 dark:text-mist">{badge}</span>)
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-3xl bg-white/70 p-4 dark:bg-white/10">
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className="mt-2 text-2xl font-bold text-ink dark:text-mist">{value}</p>
    </div>
  );
}
