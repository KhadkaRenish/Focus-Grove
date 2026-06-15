"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Clipboard, Pause, Play, Plus, RotateCcw } from "lucide-react";
import { AmbientSoundControl } from "@/components/AmbientSoundControl";
import { Modal } from "@/components/Modal";
import { TreeArt } from "@/components/TreeArt";
import { buildSummary, calculateFocusScore, scoreMessage } from "@/lib/productivity";
import { makeId, useFocusStore } from "@/lib/store";
import { durations, focusCategories, FocusCategory, FocusMode, FocusSession, TaskStatus, TreeType, WorkMode, workModes, WorkTask } from "@/lib/types";
import { blockerSuggestions, externalLinkFields, workModeConfigs } from "@/lib/workModes";

const phrases = ["Breathe into the next minute.", "Stay with the task in front of you.", "Small focus becomes visible progress.", "Let the grove hold the clock."];
const activeTimerKey = "focus-grove-active-timer";

type TimerState = "idle" | "running" | "paused" | "completed" | "failed";
type ActiveTimerSnapshot = {
  workMode: WorkMode;
  taskId: string;
  taskName: string;
  description: string;
  duration: number;
  customDuration: string;
  treeType: TreeType;
  category: FocusCategory;
  focusMode: FocusMode;
  remaining: number;
  endAt: number | null;
  startedAt: string | null;
  distractions: number;
  checklistCompleted: string[];
  notes: string;
  blockers: string[];
  nextAction: string;
  roleFields: Record<string, string>;
  externalLinks: Record<string, string>;
  state: "running" | "paused";
};

export default function TimerPage() {
  const settings = useFocusStore((state) => state.settings);
  const tasks = useFocusStore((state) => state.tasks);
  const templates = useFocusStore((state) => state.templates);
  const addSession = useFocusStore((state) => state.addSession);
  const addTask = useFocusStore((state) => state.addTask);
  const updateSettings = useFocusStore((state) => state.updateSettings);

  const [workMode, setWorkMode] = useState<WorkMode>(settings.activeWorkMode);
  const config = workModeConfigs[workMode];
  const [taskId, setTaskId] = useState("");
  const [taskName, setTaskName] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState(settings.defaultDuration);
  const [customDuration, setCustomDuration] = useState("");
  const [treeType, setTreeType] = useState<TreeType>(config.rewardTree);
  const [category, setCategory] = useState<FocusCategory>(config.defaultCategory);
  const [focusMode, setFocusMode] = useState<FocusMode>(settings.defaultFocusMode);
  const [state, setState] = useState<TimerState>("idle");
  const [remaining, setRemaining] = useState(settings.defaultDuration * 60);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const [distractions, setDistractions] = useState(0);
  const [warning, setWarning] = useState("");
  const [modal, setModal] = useState<"complete" | "giveup" | "failed" | null>(null);
  const [checklistCompleted, setChecklistCompleted] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [blockers, setBlockers] = useState<string[]>([]);
  const [blockerDraft, setBlockerDraft] = useState("");
  const [nextAction, setNextAction] = useState("");
  const [roleFields, setRoleFields] = useState<Record<string, string>>({});
  const [externalLinks, setExternalLinks] = useState<Record<string, string>>({});
  const [lastSession, setLastSession] = useState<FocusSession | null>(null);
  const strictTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const selectedMinutes = useMemo(() => Math.max(1, customDuration ? Number(customDuration) : duration), [customDuration, duration]);
  const totalSeconds = Math.max(1, selectedMinutes * 60);
  const progress = Math.min(100, Math.max(0, ((totalSeconds - remaining) / totalSeconds) * 100));
  const canStart = taskName.trim().length > 0 && state === "idle";
  const phrase = phrases[Math.floor(progress / 25)] || phrases[0];
  const modeTasks = tasks.filter((task) => task.workMode === workMode && task.status !== "Done");
  const modeTemplates = templates.filter((template) => template.workMode === workMode);

  const display = useMemo(() => {
    const mins = Math.floor(remaining / 60).toString().padStart(2, "0");
    const secs = Math.floor(remaining % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  }, [remaining]);

  const persistActiveTimer = useCallback(
    (nextState: "running" | "paused", nextRemaining = remaining, nextEndAt = endAt) => {
      if (typeof window === "undefined") return;
      const snapshot: ActiveTimerSnapshot = {
        workMode,
        taskId,
        taskName,
        description,
        duration,
        customDuration,
        treeType,
        category,
        focusMode,
        remaining: nextRemaining,
        endAt: nextEndAt,
        startedAt,
        distractions,
        checklistCompleted,
        notes,
        blockers,
        nextAction,
        roleFields,
        externalLinks,
        state: nextState
      };
      window.localStorage.setItem(activeTimerKey, JSON.stringify(snapshot));
    },
    [blockers, category, checklistCompleted, customDuration, description, distractions, duration, endAt, externalLinks, focusMode, nextAction, notes, remaining, roleFields, startedAt, taskId, taskName, treeType, workMode]
  );

  useEffect(() => {
    const raw = window.localStorage.getItem(activeTimerKey);
    if (!raw) return;
    try {
      const snapshot = JSON.parse(raw) as ActiveTimerSnapshot;
      const nextConfig = workModeConfigs[snapshot.workMode];
      /* eslint-disable react-hooks/set-state-in-effect -- Restores timer state once from localStorage after hydration. */
      setWorkMode(snapshot.workMode);
      setTaskId(snapshot.taskId);
      setTaskName(snapshot.taskName);
      setDescription(snapshot.description);
      setDuration(snapshot.duration);
      setCustomDuration(snapshot.customDuration);
      setTreeType(snapshot.treeType || nextConfig.rewardTree);
      setCategory(snapshot.category || nextConfig.defaultCategory);
      setFocusMode(snapshot.focusMode);
      setStartedAt(snapshot.startedAt);
      setDistractions(snapshot.distractions);
      setChecklistCompleted(snapshot.checklistCompleted || []);
      setNotes(snapshot.notes || "");
      setBlockers(snapshot.blockers || []);
      setNextAction(snapshot.nextAction || "");
      setRoleFields(snapshot.roleFields || {});
      setExternalLinks(snapshot.externalLinks || {});
      if (snapshot.state === "running" && snapshot.endAt) {
        const nextRemaining = Math.max(0, Math.ceil((snapshot.endAt - Date.now()) / 1000));
        setRemaining(nextRemaining);
        setEndAt(snapshot.endAt);
        setState(nextRemaining > 0 ? "running" : "idle");
      } else {
        setRemaining(snapshot.remaining);
        setEndAt(null);
        setState("paused");
      }
      /* eslint-enable react-hooks/set-state-in-effect */
    } catch {
      window.localStorage.removeItem(activeTimerKey);
    }
  }, []);

  function resetMode(nextMode: WorkMode) {
    const nextConfig = workModeConfigs[nextMode];
    setWorkMode(nextMode);
    updateSettings({ activeWorkMode: nextMode });
    setTreeType(nextConfig.rewardTree);
    setCategory(nextConfig.defaultCategory);
    setChecklistCompleted([]);
    setRoleFields({});
    setTaskId("");
  }

  function applyTemplate(name: string) {
    setTaskName(name);
    setDescription("");
  }

  function applySavedTemplate(id: string) {
    const template = templates.find((item) => item.id === id);
    if (!template) return;
    resetMode(template.workMode);
    setTaskName(template.name);
    setDuration(template.duration);
    setRemaining(template.duration * 60);
    setCategory(template.category);
    setTreeType(template.treeType);
  }

  function selectTask(id: string) {
    setTaskId(id);
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    setTaskName(task.title);
    setDescription(task.description || "");
    setCategory(task.category);
    setExternalLinks(task.links);
  }

  const addBlocker = useCallback((value = blockerDraft) => {
    const next = value.trim();
    if (!next) return;
    setBlockers((items) => (items.includes(next) ? items : [...items, next]));
    setBlockerDraft("");
  }, [blockerDraft]);

  const ensureTask = useCallback((): string | undefined => {
    if (taskId) return taskId;
    const now = new Date().toISOString();
    const task: WorkTask = {
      id: makeId(),
      title: taskName.trim(),
      description: description.trim(),
      workMode,
      category,
      status: "In Progress" as TaskStatus,
      estimatedPomodoros: 1,
      sessionIds: [],
      createdAt: now,
      updatedAt: now,
      links: externalLinks
    };
    addTask(task);
    setTaskId(task.id);
    return task.id;
  }, [addTask, category, description, externalLinks, taskId, taskName, workMode]);

  const startTimer = useCallback(() => {
    const start = new Date().toISOString();
    const nextEndAt = Date.now() + selectedMinutes * 60 * 1000;
    setDuration(selectedMinutes);
    setRemaining(selectedMinutes * 60);
    setEndAt(nextEndAt);
    setStartedAt(start);
    setDistractions(0);
    setWarning("");
    setState("running");
    window.localStorage.setItem(activeTimerKey, JSON.stringify({
      workMode,
      taskId,
      taskName,
      description,
      duration: selectedMinutes,
      customDuration,
      treeType,
      category,
      focusMode,
      remaining: selectedMinutes * 60,
      endAt: nextEndAt,
      startedAt: start,
      distractions: 0,
      checklistCompleted,
      notes,
      blockers,
      nextAction,
      roleFields,
      externalLinks,
      state: "running"
    } satisfies ActiveTimerSnapshot));
  }, [blockers, category, checklistCompleted, customDuration, description, externalLinks, focusMode, nextAction, notes, roleFields, selectedMinutes, taskId, taskName, treeType, workMode]);

  const pauseTimer = useCallback(() => {
    const nextRemaining = endAt ? Math.max(0, Math.ceil((endAt - Date.now()) / 1000)) : remaining;
    setRemaining(nextRemaining);
    setEndAt(null);
    setState("paused");
    persistActiveTimer("paused", nextRemaining, null);
  }, [endAt, persistActiveTimer, remaining]);

  const resumeTimer = useCallback(() => {
    const nextEndAt = Date.now() + remaining * 1000;
    setEndAt(nextEndAt);
    setState("running");
    persistActiveTimer("running", remaining, nextEndAt);
  }, [persistActiveTimer, remaining]);

  const saveSession = useCallback(
    (status: "completed" | "failed", reason?: string) => {
      const now = new Date().toISOString();
      const linkedTaskId = status === "completed" ? ensureTask() : taskId || undefined;
      const base: FocusSession = {
        id: makeId(),
        taskId: linkedTaskId,
        taskName: taskName.trim() || "Untitled focus session",
        description: description.trim(),
        duration: selectedMinutes,
        treeType,
        focusMode,
        workMode,
        category,
        status,
        startedAt: startedAt || now,
        completedAt: now,
        distractions,
        checklistItems: config.checklist,
        checklistCompleted,
        notes: notes.trim(),
        blockers,
        nextAction: nextAction.trim(),
        roleFields,
        externalLinks,
        failReason: reason
      };
      const focusScore = calculateFocusScore(base);
      const session = { ...base, focusScore, summary: buildSummary({ ...base, focusScore }) };
      addSession(session);
      window.localStorage.removeItem(activeTimerKey);
      setLastSession(session);
      setState(status === "completed" ? "completed" : "failed");
      setModal(status === "completed" ? "complete" : "failed");
    },
    [addSession, blockers, category, checklistCompleted, config.checklist, description, distractions, ensureTask, externalLinks, focusMode, nextAction, notes, roleFields, selectedMinutes, startedAt, taskId, taskName, treeType, workMode]
  );

  const completeSession = useCallback(() => saveSession("completed"), [saveSession]);
  const failSession = useCallback((reason: string) => saveSession("failed", reason), [saveSession]);

  useEffect(() => {
    if (state !== "running" || !endAt) return;
    const interval = setInterval(() => {
      const nextRemaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setRemaining(nextRemaining);
      if (nextRemaining <= 0) {
        clearInterval(interval);
        completeSession();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [state, endAt, completeSession]);

  useEffect(() => {
    if (state === "running" || state === "paused") {
      const handle = window.setTimeout(() => persistActiveTimer(state, remaining, endAt), 250);
      return () => window.clearTimeout(handle);
    }
    return undefined;
  }, [blockers, checklistCompleted, endAt, externalLinks, notes, persistActiveTimer, remaining, roleFields, state]);

  useEffect(() => {
    function handleVisibility() {
      if (state !== "running") return;
      if (document.hidden) {
        setDistractions((count) => count + 1);
        if (focusMode === "Strict Mode") {
          setWarning("Strict Mode will fail this session if you stay away for more than 3 seconds.");
          strictTimer.current = setTimeout(() => failSession("Strict Mode ended the session after leaving the page."), 3000);
        } else {
          setWarning("Distraction noted. Return to the task when you are ready.");
        }
      } else if (strictTimer.current) {
        clearTimeout(strictTimer.current);
        strictTimer.current = null;
      }
    }
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      if (strictTimer.current) clearTimeout(strictTimer.current);
    };
  }, [state, focusMode, failSession]);

  useEffect(() => {
    function handleKeys(event: KeyboardEvent) {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLSelectElement) return;
      if (event.code === "Space") {
        event.preventDefault();
        if (state === "idle" && canStart) startTimer();
        else if (state === "running") pauseTimer();
        else if (state === "paused") resumeTimer();
      }
      if (event.key.toLowerCase() === "b") addBlocker("Quick blocker");
      if (event.key.toLowerCase() === "n") document.getElementById("focus-notes")?.focus();
      if (event.key.toLowerCase() === "f") window.location.href = "/forest";
      if (event.key.toLowerCase() === "t") document.getElementById("task-name")?.focus();
      if (event.key === "Escape") setModal(null);
    }
    window.addEventListener("keydown", handleKeys);
    return () => window.removeEventListener("keydown", handleKeys);
  }, [addBlocker, canStart, pauseTimer, resumeTimer, startTimer, state]);

  function resetForm() {
    setState("idle");
    window.localStorage.removeItem(activeTimerKey);
    setRemaining(selectedMinutes * 60);
    setEndAt(null);
    setTaskId("");
    setTaskName("");
    setDescription("");
    setStartedAt(null);
    setDistractions(0);
    setWarning("");
    setModal(null);
    setChecklistCompleted([]);
    setNotes("");
    setBlockers([]);
    setNextAction("");
    setRoleFields({});
    setExternalLinks({});
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-moss">Role-based focus workspace</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-normal">Pomodoro Timer</h1>
        <p className="mt-3 max-w-2xl text-muted">Choose a task, grow a tree, and protect your focus with role-specific helpers.</p>
      </div>
      <div className="mt-8 grid gap-6 xl:grid-cols-[.82fr_1.18fr]">
        <section className="glass-card p-6 lg:p-7">
          <h2 className="text-2xl font-semibold">Work Mode setup</h2>
          <div className="mt-5 space-y-4">
            <label className="block text-sm font-semibold">Work Mode<select className="calm-field mt-2" value={workMode} onChange={(e) => resetMode(e.target.value as WorkMode)} disabled={state !== "idle"}>{workModes.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="block text-sm font-semibold">Saved focus template<select className="calm-field mt-2" defaultValue="" onChange={(e) => applySavedTemplate(e.target.value)} disabled={state !== "idle"}><option value="">Choose saved template</option>{modeTemplates.map((item) => <option key={item.id} value={item.id}>{item.name} - {item.duration} min</option>)}</select></label>
            <label className="block text-sm font-semibold">Task board item<select className="calm-field mt-2" value={taskId} onChange={(e) => selectTask(e.target.value)} disabled={state !== "idle"}><option value="">Create/link from task name</option>{modeTasks.map((task) => <option key={task.id} value={task.id}>{task.title} ({task.status})</option>)}</select></label>
            <label className="block text-sm font-semibold">Task name<input id="task-name" className="calm-field mt-2" value={taskName} onChange={(e) => setTaskName(e.target.value)} disabled={state !== "idle"} placeholder="Study JavaScript" /></label>
            <div>
              <p className="text-sm font-semibold">Role task templates</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {config.templates.map((item) => <button key={item} className="rounded-full bg-white px-3 py-2 text-xs font-semibold text-ink/70 shadow-sm transition hover:text-moss dark:bg-white/10 dark:text-mist/70" disabled={state !== "idle"} onClick={() => applyTemplate(item)}>{item}</button>)}
              </div>
            </div>
            <label className="block text-sm font-semibold">Description<textarea className="calm-field mt-2 min-h-20" value={description} onChange={(e) => setDescription(e.target.value)} disabled={state !== "idle"} placeholder="Optional notes for this focus block" /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold">Duration<select className="calm-field mt-2" value={duration} onChange={(e) => { const next = Number(e.target.value); setDuration(next); if (state === "idle" && !customDuration) setRemaining(next * 60); }} disabled={state !== "idle"}>{durations.map((item) => <option key={item} value={item}>{item} minutes</option>)}</select></label>
              <label className="block text-sm font-semibold">Custom minutes<input className="calm-field mt-2" min={1} type="number" value={customDuration} onChange={(e) => { setCustomDuration(e.target.value); const next = Math.max(1, Number(e.target.value || duration)); if (state === "idle") setRemaining(next * 60); }} disabled={state !== "idle"} placeholder="Optional" /></label>
              <label className="block text-sm font-semibold">Category<select className="calm-field mt-2" value={category} onChange={(e) => setCategory(e.target.value as FocusCategory)} disabled={state !== "idle"}>{focusCategories.map((item) => <option key={item}>{item}</option>)}</select></label>
              <label className="block text-sm font-semibold">Role tree<select className="calm-field mt-2" value={treeType} onChange={(e) => setTreeType(e.target.value as TreeType)} disabled={state !== "idle"}><option>{config.rewardTree}</option><option>Pine</option><option>Sakura</option><option>Oak</option><option>Bamboo</option><option>Maple</option><option>Moon Tree</option><option>Crystal Tree</option></select></label>
            </div>
            <div>
              <p className="text-sm font-semibold">Focus mode</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(["Normal Mode", "Strict Mode"] as FocusMode[]).map((mode) => <button key={mode} disabled={state !== "idle"} onClick={() => setFocusMode(mode)} className={mode === focusMode ? "primary-button" : "secondary-button"}>{mode}</button>)}
              </div>
            </div>
          </div>
        </section>

        <section className="glass-card p-6 lg:p-7">
          <div className="flex flex-col gap-2 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-moss">{workMode} • {treeType} • {focusMode}</p>
            <h2 className="text-3xl font-semibold">{taskName || "Name a professional task to begin"}</h2>
          </div>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_.9fr] lg:items-center">
            <div className="relative mx-auto grid h-72 w-72 place-items-center rounded-full bg-gradient-to-b from-white via-cream to-softgreen shadow-glow dark:from-white/10 dark:via-white/5 dark:to-moss/10">
              <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(77,124,72,.16)" strokeWidth="8" />
                <circle cx="60" cy="60" r="54" fill="none" stroke="#4d7c48" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 54}`} strokeDashoffset={`${2 * Math.PI * 54 * (1 - progress / 100)}`} />
              </svg>
              <div className="relative text-center">
                <div className="text-5xl font-semibold">{display}</div>
                <p className="mt-2 text-sm font-semibold text-moss">{Math.round(progress)}% grown</p>
              </div>
            </div>
            <div>
              <TreeArt type={treeType} progress={progress} failed={state === "failed"} />
              <p className="mt-2 text-center text-ink/62 dark:text-mist/62">{phrase}</p>
            </div>
          </div>

          {warning && <div className="mt-5 rounded-3xl border border-amberleaf/30 bg-amberleaf/15 p-4 text-sm font-medium text-soil dark:text-mist">{warning}</div>}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {state === "idle" && <button className="primary-button" disabled={!canStart} onClick={startTimer}><Play size={18} />Start</button>}
            {state === "running" && <button className="secondary-button" onClick={pauseTimer}><Pause size={18} />Pause</button>}
            {state === "paused" && <button className="primary-button" onClick={resumeTimer}><Play size={18} />Resume</button>}
            {(state === "running" || state === "paused") && <button className="secondary-button" onClick={() => setModal("giveup")}><RotateCcw size={18} />Give Up</button>}
            <button className="secondary-button" disabled={remaining > 0 || state !== "completed"}><Check size={18} />Complete manually</button>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <div className="rounded-3xl bg-white/70 p-5 shadow-sm dark:bg-white/10">
              <h3 className="font-semibold">{config.helperTitle}</h3>
              <div className="mt-3 space-y-2">
                {config.checklist.map((item) => (
                  <label key={item} className="flex items-center gap-3 rounded-2xl bg-softgreen/60 p-3 text-sm text-ink dark:bg-white/10 dark:text-mist">
                    <input className="h-4 w-4 accent-moss" type="checkbox" checked={checklistCompleted.includes(item)} onChange={(e) => setChecklistCompleted((current) => e.target.checked ? [...current, item] : current.filter((entry) => entry !== item))} />
                    {item}
                  </label>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <div className="rounded-3xl bg-white/70 p-5 shadow-sm dark:bg-white/10">
                <h3 className="font-semibold">Notes Panel</h3>
                <textarea id="focus-notes" className="calm-field mt-3 min-h-28" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Quick notes while focusing" />
                <input className="calm-field mt-3" value={nextAction} onChange={(e) => setNextAction(e.target.value)} placeholder="Next action" />
              </div>
              <div className="rounded-3xl bg-white/70 p-5 shadow-sm dark:bg-white/10">
                <h3 className="font-semibold">Blocker Log</h3>
                <div className="mt-3 flex gap-2"><input className="calm-field" value={blockerDraft} onChange={(e) => setBlockerDraft(e.target.value)} placeholder="Add blocker" /><button className="secondary-button px-4" onClick={() => addBlocker()}><Plus size={16} /></button></div>
                <div className="mt-3 flex flex-wrap gap-2">{blockerSuggestions.map((item) => <button key={item} className="rounded-full bg-amberleaf/15 px-3 py-1 text-xs font-semibold text-soil dark:text-mist" onClick={() => addBlocker(item)}>{item}</button>)}</div>
                <div className="mt-3 flex flex-wrap gap-2">{blockers.map((item) => <span key={item} className="rounded-full bg-moss/10 px-3 py-1 text-xs font-semibold text-moss">{item}</span>)}</div>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-3xl bg-white/70 p-5 shadow-sm dark:bg-white/10">
            <h3 className="font-semibold">Role details</h3>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {config.fields.map((field) => (
                <label key={field.key} className="block text-sm font-semibold">
                  {field.label}
                  {field.type === "select" ? (
                    <select className="calm-field mt-2" value={roleFields[field.key] || ""} onChange={(e) => setRoleFields({ ...roleFields, [field.key]: e.target.value })}><option value="">Select</option>{field.options?.map((item) => <option key={item}>{item}</option>)}</select>
                  ) : field.type === "textarea" ? (
                    <textarea className="calm-field mt-2 min-h-20" value={roleFields[field.key] || ""} onChange={(e) => setRoleFields({ ...roleFields, [field.key]: e.target.value })} />
                  ) : (
                    <input className="calm-field mt-2" type={field.type} value={roleFields[field.key] || ""} onChange={(e) => setRoleFields({ ...roleFields, [field.key]: e.target.value })} />
                  )}
                </label>
              ))}
            </div>
          </div>

          <div className="mt-6 rounded-3xl bg-white/70 p-5 shadow-sm dark:bg-white/10">
            <h3 className="font-semibold">External links</h3>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {externalLinkFields.map((field) => <label key={field.key} className="block text-sm font-semibold">{field.label}<input className="calm-field mt-2" type="url" value={externalLinks[field.key] || ""} onChange={(e) => setExternalLinks({ ...externalLinks, [field.key]: e.target.value })} placeholder="Paste link" /></label>)}
            </div>
          </div>

          <AmbientSoundControl />
        </section>
      </div>

      {modal === "complete" && lastSession && (
        <Modal title="Smart Session Summary" onClose={resetForm}>
          <TreeArt type={treeType} progress={100} size="md" />
          <div className="rounded-3xl bg-white/70 p-4 dark:bg-white/10">
            <p className="text-lg font-semibold">{lastSession.taskName}</p>
            <p className="mt-1 text-sm text-ink/60 dark:text-mist/60">{lastSession.workMode} • {lastSession.duration} minutes • {lastSession.treeType}</p>
            <p className="mt-3 text-2xl font-semibold text-moss">{lastSession.focusScore}/100</p>
            <p className="text-sm text-ink/60 dark:text-mist/60">{scoreMessage(lastSession.focusScore)}</p>
            <pre className="mt-4 whitespace-pre-wrap rounded-lg bg-mist p-4 text-sm dark:bg-[#111713]">{lastSession.summary}</pre>
          </div>
          <div className="mt-5 flex gap-3">
            <button className="secondary-button flex-1" onClick={() => navigator.clipboard.writeText(lastSession.summary || "")}><Clipboard size={18} />Copy summary</button>
            <button className="primary-button flex-1" onClick={resetForm}>Plant another tree</button>
          </div>
        </Modal>
      )}
      {modal === "failed" && <Modal title="Session failed" onClose={resetForm}><TreeArt type={treeType} progress={progress} failed size="md" /><p className="text-center text-ink/70 dark:text-mist/70">This session was saved in history as failed with blockers and notes.</p><button className="primary-button mt-6 w-full" onClick={resetForm}>Start fresh</button></Modal>}
      {modal === "giveup" && <Modal title="Give up this session?" onClose={() => setModal(null)}><p className="leading-7 text-ink/70 dark:text-mist/70">The tree will wither and this Pomodoro will be saved as a failed session instead of joining your forest.</p><div className="mt-6 flex gap-3"><button className="secondary-button flex-1" onClick={() => setModal(null)}>Keep focusing</button><button className="primary-button flex-1" onClick={() => failSession("User gave up before the timer finished.")}>Confirm give up</button></div></Modal>}
    </div>
  );
}
