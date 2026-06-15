"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { TreeArt } from "@/components/TreeArt";
import { EmptyState } from "@/components/ui/EmptyState";
import { makeId, useFocusStore } from "@/lib/store";
import { focusCategories, FocusCategory, taskStatuses, TaskStatus, WorkMode, workModes, WorkTask } from "@/lib/types";
import { workModeConfigs } from "@/lib/workModes";

export default function TaskBoardPage() {
  const tasks = useFocusStore((state) => state.tasks);
  const sessions = useFocusStore((state) => state.sessions);
  const addTask = useFocusStore((state) => state.addTask);
  const updateTask = useFocusStore((state) => state.updateTask);
  const deleteTask = useFocusStore((state) => state.deleteTask);
  const activeMode = useFocusStore((state) => state.settings.activeWorkMode);
  const [title, setTitle] = useState("");
  const [workMode, setWorkMode] = useState<WorkMode>(activeMode);
  const [category, setCategory] = useState<FocusCategory>(workModeConfigs[activeMode].defaultCategory);
  const [estimate, setEstimate] = useState(1);

  const sessionCountByTask = useMemo(() => {
    return sessions.reduce<Record<string, number>>((acc, session) => {
      if (!session.taskId || session.status !== "completed") return acc;
      acc[session.taskId] = (acc[session.taskId] || 0) + 1;
      return acc;
    }, {});
  }, [sessions]);

  function createTask() {
    if (!title.trim()) return;
    const now = new Date().toISOString();
    const task: WorkTask = {
      id: makeId(),
      title: title.trim(),
      workMode,
      category,
      status: "To Do",
      estimatedPomodoros: estimate,
      sessionIds: [],
      createdAt: now,
      updatedAt: now,
      links: {}
    };
    addTask(task);
    setTitle("");
    setEstimate(1);
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-8">
      <p className="text-sm font-semibold uppercase tracking-[0.22em] text-moss">Task estimate vs actual</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-normal">Task Board</h1>
      <section className="glass-card mt-8 p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_220px_190px_120px_auto]">
          <input className="calm-field" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Add a professional task" />
          <select className="calm-field" value={workMode} onChange={(event) => { const next = event.target.value as WorkMode; setWorkMode(next); setCategory(workModeConfigs[next].defaultCategory); }}>{workModes.map((mode) => <option key={mode}>{mode}</option>)}</select>
          <select className="calm-field" value={category} onChange={(event) => setCategory(event.target.value as FocusCategory)}>{focusCategories.map((item) => <option key={item}>{item}</option>)}</select>
          <input className="calm-field" type="number" min={1} value={estimate} onChange={(event) => setEstimate(Number(event.target.value))} aria-label="Estimated Pomodoros" />
          <button className="primary-button" onClick={createTask}><Plus size={18} />Add</button>
        </div>
      </section>
      <section className="mt-8 grid gap-5 xl:grid-cols-4">
        {taskStatuses.map((status) => {
          const columnTasks = tasks.filter((task) => task.status === status);
          return (
            <div key={status} className="rounded-3xl border border-moss/10 bg-white/72 p-4 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-[#17231a]/75">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">{status}</h2>
                <span className="rounded-full bg-moss/10 px-3 py-1 text-xs font-semibold text-moss">{columnTasks.length}</span>
              </div>
              <div className="mt-4 space-y-3">
                {columnTasks.length === 0 ? (
                  <div className="rounded-2xl bg-white/70 p-5 text-sm text-ink/55 dark:bg-white/10 dark:text-mist/60">No tasks here yet. Move work into this lane as your day changes.</div>
                ) : (
                  columnTasks.map((task) => {
                    const actual = sessionCountByTask[task.id] || 0;
                    return (
                      <article key={task.id} className="rounded-lg bg-white/80 p-4 dark:bg-white/10">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-semibold">{task.title}</h3>
                            <p className="mt-1 text-xs text-ink/58 dark:text-mist/58">{task.workMode} • {task.category}</p>
                          </div>
                          <button className="text-ink/40 transition hover:text-[#9b4d3d] dark:text-mist/50" onClick={() => deleteTask(task.id)} aria-label={`Delete ${task.title}`}><Trash2 size={17} /></button>
                        </div>
                        <div className="mt-3 flex items-center gap-3">
                          <TreeArt type={workModeConfigs[task.workMode].rewardTree} size="sm" progress={actual ? 100 : 45} />
                          <div className="text-sm">
                            <p><span className="font-semibold">Estimate:</span> {task.estimatedPomodoros}</p>
                            <p><span className="font-semibold">Actual:</span> {actual}</p>
                          </div>
                        </div>
                        <select className="calm-field mt-3" value={task.status} onChange={(event) => updateTask(task.id, { status: event.target.value as TaskStatus })}>{taskStatuses.map((item) => <option key={item}>{item}</option>)}</select>
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </section>
      {tasks.length === 0 && (
        <div className="mt-8">
          <EmptyState title="Create your first task" description="Add a professional task, estimate the Pomodoros, and grow one or more trees under it as you work." />
        </div>
      )}
    </div>
  );
}
