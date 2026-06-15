"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { StatCard } from "@/components/StatCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDay, sessionDay } from "@/lib/date";
import { completedSessions } from "@/lib/metrics";
import { useFocusStore } from "@/lib/store";

const chartLoading = () => <Skeleton className="h-[300px] w-full rounded-3xl" />;
const LineMetricChart = dynamic(() => import("@/components/AnalyticsVisuals").then((module) => module.LineMetricChart), { ssr: false, loading: chartLoading });
const BarMetricChart = dynamic(() => import("@/components/AnalyticsVisuals").then((module) => module.BarMetricChart), { ssr: false, loading: chartLoading });
const PieMetricChart = dynamic(() => import("@/components/AnalyticsVisuals").then((module) => module.PieMetricChart), { ssr: false, loading: chartLoading });

export default function AnalyticsPage() {
  const sessions = useFocusStore((state) => state.sessions);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const completed = completedSessions(sessions);
  const failed = sessions.filter((session) => session.status === "failed");
  const total = sessions.length;
  const totalMinutes = completed.reduce((sum, session) => sum + session.duration, 0);
  const completionRate = total ? Math.round((completed.length / total) * 100) : 0;
  const longest = completed.reduce((max, session) => Math.max(max, session.duration), 0);
  const distractions = sessions.reduce((sum, session) => sum + session.distractions, 0);

  const byDay = Object.values(completed.reduce<Record<string, { day: string; minutes: number; count: number }>>((acc, session) => {
    const day = sessionDay(session);
    acc[day] = acc[day] || { day: formatDay(day), minutes: 0, count: 0 };
    acc[day].minutes += session.duration;
    acc[day].count += 1;
    return acc;
  }, {})).slice(-10);

  const byTree = Object.values(completed.reduce<Record<string, { name: string; value: number }>>((acc, session) => {
    acc[session.treeType] = acc[session.treeType] || { name: session.treeType, value: 0 };
    acc[session.treeType].value += 1;
    return acc;
  }, {}));

  const byTask = Object.values(completed.reduce<Record<string, { task: string; minutes: number }>>((acc, session) => {
    acc[session.taskName] = acc[session.taskName] || { task: session.taskName.slice(0, 18), minutes: 0 };
    acc[session.taskName].minutes += session.duration;
    return acc;
  }, {})).slice(0, 8);

  const byMode = Object.values(completed.reduce<Record<string, { mode: string; minutes: number }>>((acc, session) => {
    acc[session.workMode] = acc[session.workMode] || { mode: session.workMode, minutes: 0 };
    acc[session.workMode].minutes += session.duration;
    return acc;
  }, {}));

  const minutesByDate = completed.reduce<Record<string, number>>((acc, session) => {
    const key = new Date(session.completedAt || session.startedAt).toISOString().slice(0, 10);
    acc[key] = (acc[key] || 0) + session.duration;
    return acc;
  }, {});
  const heatmapDays = Array.from({ length: 56 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (55 - index));
    const key = date.toISOString().slice(0, 10);
    return { key, label: formatDay(date), minutes: minutesByDate[key] || 0 };
  });

  const selectedSessions = selectedDay ? completed.filter((session) => new Date(session.completedAt || session.startedAt).toISOString().slice(0, 10) === selectedDay) : [];

  const bestDay = [...byDay].sort((a, b) => b.minutes - a.minutes)[0]?.day || "None yet";
  const mostUsedTree = [...byTree].sort((a, b) => b.value - a.value)[0]?.name || "None yet";

  return (
    <div className="mx-auto max-w-7xl px-5 py-8">
      <p className="text-sm font-semibold uppercase tracking-[0.22em] text-moss">Focus patterns</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-normal">Analytics</h1>
      <section className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Completion rate" value={`${completionRate}%`} />
        <StatCard label="Failed sessions" value={failed.length} />
        <StatCard label="Distractions" value={distractions} />
        <StatCard label="Longest session" value={`${longest} min`} />
      </section>
      <section className="mt-6 grid gap-6 xl:grid-cols-2">
        <ChartCard title="Total focus minutes by day">
          <LineMetricChart data={byDay} dataKey="minutes" />
        </ChartCard>
        <ChartCard title="Completed Pomodoros by day">
          <BarMetricChart data={byDay} xKey="day" dataKey="count" />
        </ChartCard>
        <ChartCard title="Focus time by task">
          <BarMetricChart data={byTask} xKey="task" dataKey="minutes" layout="vertical" />
        </ChartCard>
        <ChartCard title="Tree type mix">
          <PieMetricChart data={byTree} />
        </ChartCard>
        <ChartCard title="Focus minutes by Work Mode">
          <BarMetricChart data={byMode} xKey="mode" dataKey="minutes" />
        </ChartCard>
        <ChartCard title="Calendar heatmap">
          <div className="grid grid-cols-8 gap-2">
            {heatmapDays.map((day) => {
              const level = day.minutes === 0 ? "bg-white/80 dark:bg-white/10" : day.minutes < 30 ? "bg-moss/25" : day.minutes < 60 ? "bg-moss/45" : day.minutes < 120 ? "bg-moss/70" : "bg-moss";
              return <button key={day.key} title={`${day.label}: ${day.minutes} minutes`} onClick={() => setSelectedDay(day.key)} className={`aspect-square rounded ${level} transition hover:ring-2 hover:ring-moss`} aria-label={`${day.label}: ${day.minutes} minutes`} />;
            })}
          </div>
          <div className="mt-4 rounded-3xl bg-white/70 p-4 text-sm dark:bg-white/10">
            {selectedDay ? (
              selectedSessions.length ? selectedSessions.map((session) => <p key={session.id} className="py-1"><span className="font-semibold">{session.taskName}</span> - {session.duration} min - {session.workMode}</p>) : <p>No sessions on this day.</p>
            ) : (
              <p>Click a day to see sessions from that date.</p>
            )}
          </div>
        </ChartCard>
      </section>
      <section className="mt-6 grid gap-4 md:grid-cols-3">
        <StatCard label="Best focus day" value={bestDay} />
        <StatCard label="Most used tree" value={mostUsedTree} />
        <StatCard label="Total focus minutes" value={totalMinutes} />
      </section>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="glass-card p-6">
      <h2 className="mb-5 text-xl font-semibold">{title}</h2>
      {children}
    </div>
  );
}
