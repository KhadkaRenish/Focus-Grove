export type TreeType =
  | "Pine"
  | "Sakura"
  | "Oak"
  | "Bamboo"
  | "Maple"
  | "Moon Tree"
  | "Crystal Tree"
  | "Circuit Pine"
  | "Roadmap Oak"
  | "Test Case Bamboo"
  | "Automation Maple"
  | "People Blossom"
  | "Pixel Sakura"
  | "Classic Grove Tree";
export type FocusMode = "Normal Mode" | "Strict Mode";
export type SessionStatus = "completed" | "failed" | "cancelled" | "in-progress";
export type ThemeMode = "light" | "dark" | "system";
export type WorkMode = "Software Engineer" | "Product Manager" | "QA Engineer" | "QA Automation Engineer" | "HR" | "Designer" | "General Focus";
export type TaskStatus = "To Do" | "In Progress" | "Done" | "Blocked";
export type FocusCategory = "Coding" | "Testing" | "Automation" | "Planning" | "Design" | "Documentation" | "Recruiting" | "Learning" | "Meeting Prep" | "Admin Work";

export type FocusSession = {
  id: string;
  taskId?: string;
  taskName: string;
  description?: string;
  duration: number;
  treeType: TreeType;
  focusMode: FocusMode;
  workMode: WorkMode;
  category: FocusCategory;
  status: SessionStatus;
  startedAt: string;
  completedAt?: string;
  distractions: number;
  checklistItems: string[];
  checklistCompleted: string[];
  notes?: string;
  blockers: string[];
  nextAction?: string;
  roleFields: Record<string, string>;
  externalLinks: Record<string, string>;
  focusScore?: number;
  summary?: string;
  failReason?: string;
};

export type WorkTask = {
  id: string;
  title: string;
  description?: string;
  workMode: WorkMode;
  category: FocusCategory;
  status: TaskStatus;
  estimatedPomodoros: number;
  sessionIds: string[];
  createdAt: string;
  updatedAt: string;
  links: Record<string, string>;
};

export type FocusTemplate = {
  id: string;
  name: string;
  duration: number;
  workMode: WorkMode;
  category: FocusCategory;
  treeType: TreeType;
};

export type DailyPlan = {
  date: string;
  priorities: string[];
  plannedPomodoros: number;
  estimatedFocusMinutes: number;
  reflection: string;
  remainingTasks: string;
};

export type Settings = {
  defaultDuration: number;
  defaultTreeType: TreeType;
  defaultFocusMode: FocusMode;
  activeWorkMode: WorkMode;
  theme: ThemeMode;
  soundVolume: number;
  strictWarning: boolean;
};

export const treeTypes: TreeType[] = ["Pine", "Sakura", "Oak", "Bamboo", "Maple", "Moon Tree", "Crystal Tree", "Circuit Pine", "Roadmap Oak", "Test Case Bamboo", "Automation Maple", "People Blossom", "Pixel Sakura", "Classic Grove Tree"];
export const durations = [5, 10, 15, 25, 30, 45, 60];
export const workModes: WorkMode[] = ["Software Engineer", "Product Manager", "QA Engineer", "QA Automation Engineer", "HR", "Designer", "General Focus"];
export const focusCategories: FocusCategory[] = ["Coding", "Testing", "Automation", "Planning", "Design", "Documentation", "Recruiting", "Learning", "Meeting Prep", "Admin Work"];
export const taskStatuses: TaskStatus[] = ["To Do", "In Progress", "Done", "Blocked"];

export const defaultSettings: Settings = {
  defaultDuration: 25,
  defaultTreeType: "Sakura",
  defaultFocusMode: "Normal Mode",
  activeWorkMode: "General Focus",
  theme: "system",
  soundVolume: 45,
  strictWarning: true
};
