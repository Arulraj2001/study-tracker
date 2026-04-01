import { Topic, PracticeItem, StreakData, Subject } from "./storage";

export function todayStr(): string {
  return new Date().toISOString().split("T")[0];
}

export function yesterdayStr(): string {
  return new Date(Date.now() - 86400000).toISOString().split("T")[0];
}

export function isOverdue(topic: Topic): boolean {
  if (topic.status === "Completed") return false;
  return topic.targetDate < todayStr();
}

export function getDueTodayTopics(topics: Topic[]): Topic[] {
  const today = todayStr();
  return topics.filter(
    (t) => t.targetDate === today && t.status !== "Completed"
  );
}

export function getOverdueTopics(topics: Topic[]): Topic[] {
  return topics.filter(isOverdue);
}

export function getPendingTopics(topics: Topic[]): Topic[] {
  return topics.filter((t) => t.status !== "Completed");
}

export function getCompletedTopics(topics: Topic[]): Topic[] {
  return topics.filter((t) => t.status === "Completed");
}

export function getTopicsBySubject(topics: Topic[], subject: Subject): Topic[] {
  return topics.filter((t) => t.subject === subject);
}

export function getSubjectProgress(topics: Topic[], subject: Subject) {
  const subjectTopics = getTopicsBySubject(topics, subject);
  const completed = subjectTopics.filter((t) => t.status === "Completed").length;
  return { total: subjectTopics.length, completed };
}

export function getRevisionStrength(revisionCount: number): "weak" | "average" | "strong" {
  if (revisionCount === 0) return "weak";
  if (revisionCount <= 2) return "average";
  return "strong";
}

export function needsRevision(topic: Topic): boolean {
  if (!topic.lastRevised) return true;
  const daysSince = Math.floor(
    (Date.now() - new Date(topic.lastRevised).getTime()) / 86400000
  );
  return daysSince >= 7;
}

export function getPracticeCompletionToday(items: PracticeItem[]): { completed: number; total: number } {
  const today = todayStr();
  const todayItems = items.filter((i) => i.date === today);
  const completed = todayItems.filter((i) => i.completed).length;
  return { completed, total: todayItems.length };
}

export function syncPracticeItemsToToday(items: PracticeItem[]): PracticeItem[] {
  const today = todayStr();
  return items.map((item) => {
    if (item.date !== today) {
      return { ...item, completed: false, date: today };
    }
    return item;
  });
}

export function computeProductivityScore(
  topics: Topic[],
  practiceItems: PracticeItem[],
  streak: StreakData
): number {
  const totalTopics = topics.length;
  const completedTopics = getCompletedTopics(topics).length;
  const topicScore = totalTopics > 0 ? (completedTopics / totalTopics) * 40 : 0;

  const { completed: pCompleted, total: pTotal } = getPracticeCompletionToday(practiceItems);
  const practiceScore = pTotal > 0 ? (pCompleted / pTotal) * 30 : 0;

  const streakScore = Math.min(streak.currentStreak * 3, 30);

  return Math.round(topicScore + practiceScore + streakScore);
}

export function computeStreak(streak: StreakData): StreakData {
  const today = todayStr();
  const yesterday = yesterdayStr();

  if (!streak.lastActiveDate) {
    const updated = { ...streak, currentStreak: 1, lastActiveDate: today };
    updated.bestStreak = Math.max(updated.currentStreak, streak.bestStreak);
    return updated;
  }

  if (streak.lastActiveDate === today) return streak;

  if (streak.lastActiveDate === yesterday) {
    const updated = { ...streak, currentStreak: streak.currentStreak + 1, lastActiveDate: today };
    updated.bestStreak = Math.max(updated.currentStreak, streak.bestStreak);
    return updated;
  }

  return {
    ...streak,
    currentStreak: 1,
    lastActiveDate: today,
    missedDays: streak.missedDays + 1,
  };
}

export function getMotivationalMessage(streak: StreakData): string {
  const s = streak.currentStreak;
  if (s === 0) return "Start your journey today. Every expert was once a beginner.";
  if (s === 1) return "Day 1 — the hardest step is done. Keep going!";
  if (s < 3) return `${s}-day streak! You are building momentum.`;
  if (s < 7) return `${s} days strong! Consistency is your superpower.`;
  if (s < 14) return `${s}-day streak! You are outworking 99% of aspirants.`;
  if (s < 30) return `${s} days — incredible dedication. Your selection is inevitable.`;
  return `${s}-day legend! Nothing can stop you now.`;
}

export function getWeeklyData(topics: Topic[], practiceItems: PracticeItem[]) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const dateStr = d.toISOString().split("T")[0];
    const dayName = d.toLocaleDateString("en", { weekday: "short" });
    const completedTopics = topics.filter(
      (t) => t.status === "Completed" && t.targetDate === dateStr
    ).length;
    const practiceComplete = practiceItems.filter(
      (p) => p.date === dateStr && p.completed
    ).length;
    const practiceTotal = practiceItems.filter((p) => p.date === dateStr).length;
    days.push({ date: dateStr, dayName, completedTopics, practiceComplete, practiceTotal });
  }
  return days;
}

export function parseQuickAdd(input: string): {
  name: string;
  subject: string;
  priority: string;
} {
  const subjectMatch = input.match(/\[(Quant|Reasoning|English|GK)\]/i);
  const priorityMatch = input.match(/\[(High|Medium|Low)\]/i);
  const name = input
    .replace(/\[Quant\]/i, "")
    .replace(/\[Reasoning\]/i, "")
    .replace(/\[English\]/i, "")
    .replace(/\[GK\]/i, "")
    .replace(/\[High\]/i, "")
    .replace(/\[Medium\]/i, "")
    .replace(/\[Low\]/i, "")
    .trim();
  return {
    name: name || input.trim(),
    subject: subjectMatch ? subjectMatch[1] : "Quant",
    priority: priorityMatch ? priorityMatch[1] : "Medium",
  };
}

export function getAverageRevisions(topics: Topic[]): number {
  if (topics.length === 0) return 0;
  const total = topics.reduce((sum, t) => sum + t.revisionCount, 0);
  return Math.round((total / topics.length) * 10) / 10;
}

export function getAverageDelayDays(topics: Topic[]): number {
  const overdue = getOverdueTopics(topics);
  if (overdue.length === 0) return 0;
  const today = new Date(todayStr());
  const totalDays = overdue.reduce((sum, t) => {
    const diff = Math.floor((today.getTime() - new Date(t.targetDate).getTime()) / 86400000);
    return sum + diff;
  }, 0);
  return Math.round(totalDays / overdue.length);
}

export const SUBJECTS: Subject[] = ["Quant", "Reasoning", "English", "GK"];

export const PRIORITY_ORDER: Record<string, number> = { High: 0, Medium: 1, Low: 2 };
export const STATUS_ORDER: Record<string, number> = { "Not Started": 0, "In Progress": 1, Completed: 2 };
