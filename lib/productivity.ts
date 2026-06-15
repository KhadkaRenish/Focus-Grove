import { FocusSession, WorkTask } from "@/lib/types";

export function calculateFocusScore(session: Pick<FocusSession, "duration" | "distractions" | "focusMode" | "checklistItems" | "checklistCompleted" | "status">) {
  const completion = session.status === "completed" ? 38 : 0;
  const distractionScore = Math.max(0, 24 - session.distractions * 8);
  const strictBonus = session.focusMode === "Strict Mode" && session.status === "completed" ? 10 : 6;
  const checklistRatio = session.checklistItems.length ? session.checklistCompleted.length / session.checklistItems.length : 0.6;
  const checklistScore = Math.round(checklistRatio * 20);
  const durationScore = Math.min(8, Math.round(session.duration / 10));
  return Math.max(0, Math.min(100, completion + distractionScore + strictBonus + checklistScore + durationScore));
}

export function scoreMessage(score = 0) {
  if (score >= 90) return "Exceptional focus. This was deep work.";
  if (score >= 75) return "Strong session. Your momentum is visible.";
  if (score >= 55) return "Solid progress. A little refinement will raise the score.";
  return "Good start. Reduce distractions and complete the checklist next time.";
}

export function buildSummary(session: FocusSession) {
  const lines = [
    `Task completed: ${session.taskName}`,
    `Work mode: ${session.workMode}`,
    `Time spent: ${session.duration} minutes`,
    `Tree planted: ${session.treeType}`,
    `Checklist completed: ${session.checklistCompleted.length}/${session.checklistItems.length}`,
    `Focus score: ${session.focusScore ?? 0}/100`
  ];
  if (session.notes) lines.push(`Notes: ${session.notes}`);
  if (session.blockers.length) lines.push(`Blockers: ${session.blockers.join(", ")}`);
  if (session.nextAction) lines.push(`Next action: ${session.nextAction}`);
  return lines.join("\n");
}

export function getAchievements(sessions: FocusSession[]) {
  const completed = sessions.filter((session) => session.status === "completed");
  const badges = [];
  if (completed.length >= 1) badges.push("First Tree Planted");
  if (completed.length >= 5) badges.push("5 Pomodoros Completed");
  if (completed.some((session) => session.duration >= 50)) badges.push("Deep Work Master");
  if (completed.some((session) => session.distractions === 0)) badges.push("Zero Distraction Session");
  if (completed.some((session) => /bug/i.test(session.taskName) || session.roleFields.bugsFound)) badges.push("Bug Crusher");
  if (completed.some((session) => session.workMode === "QA Automation Engineer")) badges.push("Automation Builder");
  if (completed.some((session) => session.workMode === "QA Engineer")) badges.push("QA Champion");
  if (completed.some((session) => session.workMode === "Product Manager")) badges.push("Roadmap Planner");
  if (completed.some((session) => session.workMode === "Designer")) badges.push("Design Sprint Finisher");
  if (completed.some((session) => session.workMode === "HR")) badges.push("HR Organizer");
  return badges;
}

export function exportJson(tasks: WorkTask[], sessions: FocusSession[]) {
  return JSON.stringify({ exportedAt: new Date().toISOString(), tasks, sessions }, null, 2);
}

export function exportCsv(tasks: WorkTask[], sessions: FocusSession[]) {
  const rows = [
    ["type", "id", "task", "workMode", "status", "duration", "focusMinutes", "notes", "blockers"],
    ...tasks.map((task) => ["task", task.id, task.title, task.workMode, task.status, "", "", task.description || "", ""]),
    ...sessions.map((session) => ["session", session.id, session.taskName, session.workMode, session.status, String(session.duration), session.status === "completed" ? String(session.duration) : "0", session.notes || "", session.blockers.join("; ")])
  ];
  return rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
}
