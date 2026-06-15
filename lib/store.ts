"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { clearIndexedDbSessions, mirrorSessionToIndexedDb } from "@/lib/storage";
import { defaultFocusTemplates } from "@/lib/workModes";
import { DailyPlan, defaultSettings, FocusSession, FocusTemplate, Settings, WorkTask } from "@/lib/types";

type FocusStore = {
  sessions: FocusSession[];
  tasks: WorkTask[];
  templates: FocusTemplate[];
  dailyPlans: Record<string, DailyPlan>;
  weeklyNotes: Record<string, string>;
  settings: Settings;
  addSession: (session: FocusSession) => void;
  updateSession: (id: string, patch: Partial<FocusSession>) => void;
  deleteSession: (id: string) => void;
  clearSessions: () => void;
  addTask: (task: WorkTask) => void;
  updateTask: (id: string, patch: Partial<WorkTask>) => void;
  deleteTask: (id: string) => void;
  addTemplate: (template: FocusTemplate) => void;
  deleteTemplate: (id: string) => void;
  updateDailyPlan: (date: string, patch: Partial<DailyPlan>) => void;
  updateWeeklyNote: (weekKey: string, note: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  resetAll: () => void;
};

export const useFocusStore = create<FocusStore>()(
  persist(
    (set, get) => ({
      sessions: [],
      tasks: [],
      templates: defaultFocusTemplates,
      dailyPlans: {},
      weeklyNotes: {},
      settings: defaultSettings,
      addSession: (session) => {
        mirrorSessionToIndexedDb(session);
        const tasks = session.taskId
          ? get().tasks.map((task) => {
              if (task.id !== session.taskId) return task;
              return {
                ...task,
                status: session.status === "completed" ? "In Progress" : task.status,
                sessionIds: task.sessionIds.includes(session.id) ? task.sessionIds : [session.id, ...task.sessionIds],
                updatedAt: new Date().toISOString()
              };
            })
          : get().tasks;
        set({ sessions: [session, ...get().sessions], tasks });
      },
      updateSession: (id, patch) => {
        const sessions = get().sessions.map((session) => {
          if (session.id !== id) return session;
          const updated = { ...session, ...patch };
          mirrorSessionToIndexedDb(updated);
          return updated;
        });
        set({ sessions });
      },
      deleteSession: (id) => set({ sessions: get().sessions.filter((session) => session.id !== id) }),
      clearSessions: () => {
        clearIndexedDbSessions();
        set({ sessions: [] });
      },
      addTask: (task) => set({ tasks: [task, ...get().tasks] }),
      updateTask: (id, patch) => set({ tasks: get().tasks.map((task) => (task.id === id ? { ...task, ...patch, updatedAt: new Date().toISOString() } : task)) }),
      deleteTask: (id) => set({ tasks: get().tasks.filter((task) => task.id !== id) }),
      addTemplate: (template) => set({ templates: [template, ...get().templates] }),
      deleteTemplate: (id) => set({ templates: get().templates.filter((template) => template.id !== id) }),
      updateDailyPlan: (date, patch) =>
        set(() => {
          const existing = get().dailyPlans[date];
          const base: DailyPlan = existing || {
            date,
            priorities: ["", "", ""],
            plannedPomodoros: 0,
            estimatedFocusMinutes: 0,
            reflection: "",
            remainingTasks: ""
          };
          return { dailyPlans: { ...get().dailyPlans, [date]: { ...base, ...patch } } };
        }),
      updateWeeklyNote: (weekKey, note) => set({ weeklyNotes: { ...get().weeklyNotes, [weekKey]: note } }),
      updateSettings: (patch) => set({ settings: { ...get().settings, ...patch } }),
      resetAll: () => {
        clearIndexedDbSessions();
        set({ sessions: [], tasks: [], templates: defaultFocusTemplates, dailyPlans: {}, weeklyNotes: {}, settings: defaultSettings });
      }
    }),
    {
      name: "focus-grove-state",
      partialize: (state) => ({ sessions: state.sessions, tasks: state.tasks, templates: state.templates, dailyPlans: state.dailyPlans, weeklyNotes: state.weeklyNotes, settings: state.settings }),
      version: 2,
      migrate: (persisted) => {
        const state = persisted as Partial<FocusStore>;
        return {
          ...state,
          tasks: state.tasks || [],
          templates: state.templates || defaultFocusTemplates,
          dailyPlans: state.dailyPlans || {},
          weeklyNotes: state.weeklyNotes || {},
          settings: { ...defaultSettings, ...state.settings },
          sessions: (state.sessions || []).map((session) => {
            const migrated: FocusSession = {
              ...session,
              checklistItems: session.checklistItems || [],
              checklistCompleted: session.checklistCompleted || [],
              blockers: session.blockers || [],
              roleFields: session.roleFields || {},
              externalLinks: session.externalLinks || {},
              workMode: session.workMode || "General Focus",
              category: session.category || "Learning"
            };
            return migrated;
          })
        };
      }
    }
  )
);

export function makeId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `session-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
