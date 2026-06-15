"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Modal } from "@/components/Modal";
import { TreeArt } from "@/components/TreeArt";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDateTime } from "@/lib/date";
import { completedSessions } from "@/lib/metrics";
import { useFocusStore } from "@/lib/store";
import { FocusSession, TreeType, treeTypes } from "@/lib/types";

const ranges = ["Today", "This week", "This month", "All time"];

export default function ForestPage() {
  const sessions = useFocusStore((state) => state.sessions);
  const [range, setRange] = useState("All time");
  const [treeType, setTreeType] = useState("All");
  const [query, setQuery] = useState("");
  const [minDuration, setMinDuration] = useState("");
  const [selected, setSelected] = useState<FocusSession | null>(null);

  const forest = useMemo(() => {
    const now = new Date();
    return completedSessions(sessions).filter((session) => {
      const date = new Date(session.completedAt || session.startedAt);
      const ageDays = (now.getTime() - date.getTime()) / 86400000;
      const inRange = range === "All time" || (range === "Today" && ageDays < 1 && date.getDate() === now.getDate()) || (range === "This week" && ageDays <= 7) || (range === "This month" && ageDays <= 31);
      return inRange && (treeType === "All" || session.treeType === treeType) && session.taskName.toLowerCase().includes(query.toLowerCase()) && (!minDuration || session.duration >= Number(minDuration));
    });
  }, [sessions, range, treeType, query, minDuration]);

  return (
    <div className="mx-auto max-w-7xl px-5 py-8">
      <p className="text-sm font-semibold uppercase tracking-[0.22em] text-moss">Completed work</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-normal">My Forest</h1>
      <section className="glass-card mt-8 grid gap-3 p-4 md:grid-cols-4">
        <select className="calm-field" value={range} onChange={(e) => setRange(e.target.value)}>{ranges.map((item) => <option key={item}>{item}</option>)}</select>
        <select className="calm-field" value={treeType} onChange={(e) => setTreeType(e.target.value)}><option>All</option>{treeTypes.map((item) => <option key={item}>{item}</option>)}</select>
        <div className="relative"><Search className="absolute left-3 top-3.5 text-ink/40" size={18} /><input className="calm-field pl-10" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tasks" /></div>
        <input className="calm-field" type="number" min={0} value={minDuration} onChange={(e) => setMinDuration(e.target.value)} placeholder="Min duration" />
      </section>
      <section className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {forest.length === 0 ? (
          <div className="col-span-full"><EmptyState title="Start your first focus session" description="Complete a Pomodoro and your task will become a named tree in this garden." /></div>
        ) : (
          forest.map((session) => (
            <button key={session.id} onClick={() => setSelected(session)} className="rounded-3xl border border-moss/10 bg-white/80 p-5 text-left shadow-soft transition hover:-translate-y-1 hover:bg-white hover:shadow-glow dark:border-white/10 dark:bg-[#17231a]/75 dark:hover:bg-white/12">
              <TreeArt type={session.treeType} progress={100} size="md" />
              <h2 className="mt-3 truncate text-xl font-semibold">{session.taskName}</h2>
              <p className="mt-1 text-sm text-ink/62 dark:text-mist/62">{session.workMode} • {session.treeType} • {session.duration} min</p>
              <p className="mt-1 text-sm text-ink/62 dark:text-mist/62">{formatDateTime(session.completedAt)}</p>
              <div className="mt-3 rounded-full bg-moss/10 px-3 py-1 text-center text-xs font-semibold text-moss">{session.focusMode} • Score {session.focusScore ?? 0} • {session.distractions} distractions</div>
            </button>
          ))
        )}
      </section>
      {selected && (
        <Modal title={selected.taskName} onClose={() => setSelected(null)}>
          <TreeArt type={selected.treeType as TreeType} progress={100} size="md" />
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {[
              ["Description", selected.description || "No description"],
              ["Duration", `${selected.duration} minutes`],
              ["Started", formatDateTime(selected.startedAt)],
              ["Completed", formatDateTime(selected.completedAt)],
              ["Tree type", selected.treeType],
              ["Focus mode", selected.focusMode],
              ["Work mode", selected.workMode],
              ["Category", selected.category],
              ["Focus score", `${selected.focusScore ?? 0}/100`],
              ["Distractions", selected.distractions],
              ["Blockers", selected.blockers?.join(", ") || "None"],
              ["Status", selected.status]
            ].map(([label, value]) => <div key={label} className="rounded-2xl bg-white/70 p-3 dark:bg-white/10"><dt className="font-semibold text-moss">{label}</dt><dd className="mt-1">{value}</dd></div>)}
          </dl>
        </Modal>
      )}
    </div>
  );
}
