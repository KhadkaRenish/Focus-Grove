"use client";

import { useMemo, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { TreeArt } from "@/components/TreeArt";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDateTime } from "@/lib/date";
import { useFocusStore } from "@/lib/store";

export default function HistoryPage() {
  const sessions = useFocusStore((state) => state.sessions);
  const deleteSession = useFocusStore((state) => state.deleteSession);
  const clearSessions = useFocusStore((state) => state.clearSessions);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => sessions.filter((session) => session.taskName.toLowerCase().includes(query.toLowerCase())), [sessions, query]);

  function clearAll() {
    if (window.confirm("Clear all Focus Grove history?")) clearSessions();
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-moss">Session archive</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-normal">Task History</h1>
        </div>
        <button className="secondary-button" onClick={clearAll}><Trash2 size={18} />Clear all</button>
      </div>
      <div className="relative mt-8"><Search className="absolute left-4 top-3.5 text-ink/40" size={18} /><input className="calm-field pl-11" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by task name" /></div>
      <section className="mt-8 space-y-4">
        {filtered.length === 0 ? (
          <EmptyState title="No session history yet" description="Start a focused work session to capture notes, blockers, summaries, and trees here." />
        ) : (
          filtered.map((session) => (
            <article key={session.id} className="grid gap-4 rounded-3xl border border-moss/10 bg-white/80 p-4 shadow-soft backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-glow dark:border-white/10 dark:bg-[#17231a]/75 sm:grid-cols-[120px_1fr_auto] sm:items-center">
              <TreeArt type={session.treeType} progress={session.status === "completed" ? 100 : 45} failed={session.status === "failed"} size="sm" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-semibold">{session.taskName}</h2>
                  <span className="rounded-full bg-moss/10 px-3 py-1 text-xs font-semibold capitalize text-moss">{session.status}</span>
                </div>
                <p className="mt-2 text-sm text-ink/62 dark:text-mist/62">{session.workMode} • {session.category} • {session.duration} min • {session.treeType} • Score {session.focusScore ?? 0}</p>
                <p className="mt-1 text-sm text-ink/62 dark:text-mist/62">{formatDateTime(session.startedAt)} → {formatDateTime(session.completedAt)}</p>
                {session.blockers?.length > 0 && <p className="mt-2 text-sm text-amberleaf">Blockers: {session.blockers.join(", ")}</p>}
                {session.notes && <p className="mt-2 text-sm text-ink/62 dark:text-mist/62">Notes: {session.notes}</p>}
                {session.failReason && <p className="mt-2 text-sm text-amberleaf">{session.failReason}</p>}
              </div>
              <button className="secondary-button px-4" onClick={() => deleteSession(session.id)} aria-label={`Delete ${session.taskName}`}><Trash2 size={18} /></button>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
