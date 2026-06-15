import { daysAgo, isSameDay, sessionDay } from "@/lib/date";
import { FocusSession } from "@/lib/types";

export function completedSessions(sessions: FocusSession[]) {
  return sessions.filter((session) => session.status === "completed");
}

export function todaysSessions(sessions: FocusSession[]) {
  const today = new Date();
  return completedSessions(sessions).filter((session) => session.completedAt && isSameDay(new Date(session.completedAt), today));
}

export function currentStreak(sessions: FocusSession[]) {
  const completedDays = new Set(completedSessions(sessions).map(sessionDay));
  let streak = 0;
  for (let i = 0; i < 365; i += 1) {
    const day = daysAgo(i).toISOString();
    if (!completedDays.has(day)) break;
    streak += 1;
  }
  return streak;
}
