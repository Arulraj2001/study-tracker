export type Subject = "Quant" | "Reasoning" | "English" | "GK";
export type Priority = "High" | "Medium" | "Low";
export type Status = "Not Started" | "In Progress" | "Completed";

export interface Topic {
  id: string;
  name: string;
  subject: Subject;
  priority: Priority;
  status: Status;
  createdDate: string;
  targetDate: string;
  revisionCount: number;
  revisionDates: string[];
  lastRevised: string | null;
  notes: string;
}

export interface PracticeItem {
  id: string;
  name: string;
  target: string;
  completed: boolean;
  date: string;
}

export interface StreakData {
  currentStreak: number;
  bestStreak: number;
  lastActiveDate: string | null;
  missedDays: number;
}

export interface Mistake {
  id: string;
  subject: Subject;
  topic: string;
  description: string;
  correctConcept: string;
  isRepeated: boolean;
  date: string;
}

const KEYS = {
  TOPICS: "st_topics",
  PRACTICE: "st_dailyPractice",
  STREAK: "st_streak",
  MISTAKES: "st_mistakes",
  THEME: "st_theme",
  SEEDED: "st_seeded",
};

function parse<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getTopics(): Topic[] {
  return parse<Topic[]>(KEYS.TOPICS, []);
}

export function saveTopics(topics: Topic[]) {
  save(KEYS.TOPICS, topics);
}

export function getPracticeItems(): PracticeItem[] {
  return parse<PracticeItem[]>(KEYS.PRACTICE, []);
}

export function savePracticeItems(items: PracticeItem[]) {
  save(KEYS.PRACTICE, items);
}

export function getStreakData(): StreakData {
  return parse<StreakData>(KEYS.STREAK, {
    currentStreak: 0,
    bestStreak: 0,
    lastActiveDate: null,
    missedDays: 0,
  });
}

export function saveStreakData(data: StreakData) {
  save(KEYS.STREAK, data);
}

export function getMistakes(): Mistake[] {
  return parse<Mistake[]>(KEYS.MISTAKES, []);
}

export function saveMistakes(mistakes: Mistake[]) {
  save(KEYS.MISTAKES, mistakes);
}

export function getTheme(): "light" | "dark" {
  return parse<"light" | "dark">(KEYS.THEME, "light");
}

export function saveTheme(theme: "light" | "dark") {
  save(KEYS.THEME, theme);
}

export function isSeeded(): boolean {
  return parse<boolean>(KEYS.SEEDED, false);
}

export function markSeeded() {
  save(KEYS.SEEDED, true);
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function todayStr(): string {
  return new Date().toISOString().split("T")[0];
}

export function seedInitialData() {
  if (isSeeded()) return;
  const today = todayStr();
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0];
  const overdue = new Date(Date.now() - 3 * 86400000).toISOString().split("T")[0];

  const topics: Topic[] = [
    {
      id: generateId(),
      name: "Simplification",
      subject: "Quant",
      priority: "High",
      status: "Completed",
      createdDate: yesterday,
      targetDate: yesterday,
      revisionCount: 3,
      revisionDates: [yesterday],
      lastRevised: yesterday,
      notes: "Focus on BODMAS and fraction tricks",
    },
    {
      id: generateId(),
      name: "Percentage & Profit",
      subject: "Quant",
      priority: "High",
      status: "In Progress",
      createdDate: yesterday,
      targetDate: today,
      revisionCount: 1,
      revisionDates: [yesterday],
      lastRevised: yesterday,
      notes: "",
    },
    {
      id: generateId(),
      name: "Number Series",
      subject: "Quant",
      priority: "Medium",
      status: "Not Started",
      createdDate: today,
      targetDate: tomorrow,
      revisionCount: 0,
      revisionDates: [],
      lastRevised: null,
      notes: "",
    },
    {
      id: generateId(),
      name: "Syllogism",
      subject: "Reasoning",
      priority: "High",
      status: "Completed",
      createdDate: yesterday,
      targetDate: yesterday,
      revisionCount: 4,
      revisionDates: [yesterday],
      lastRevised: yesterday,
      notes: "All, Some, No statements",
    },
    {
      id: generateId(),
      name: "Blood Relations",
      subject: "Reasoning",
      priority: "Medium",
      status: "Not Started",
      createdDate: today,
      targetDate: overdue,
      revisionCount: 0,
      revisionDates: [],
      lastRevised: null,
      notes: "",
    },
    {
      id: generateId(),
      name: "Reading Comprehension",
      subject: "English",
      priority: "High",
      status: "In Progress",
      createdDate: yesterday,
      targetDate: today,
      revisionCount: 2,
      revisionDates: [yesterday],
      lastRevised: yesterday,
      notes: "Practice speed reading",
    },
    {
      id: generateId(),
      name: "Cloze Test",
      subject: "English",
      priority: "Medium",
      status: "Not Started",
      createdDate: today,
      targetDate: nextWeek,
      revisionCount: 0,
      revisionDates: [],
      lastRevised: null,
      notes: "",
    },
    {
      id: generateId(),
      name: "Current Affairs - March",
      subject: "GK",
      priority: "High",
      status: "Completed",
      createdDate: yesterday,
      targetDate: yesterday,
      revisionCount: 2,
      revisionDates: [yesterday],
      lastRevised: yesterday,
      notes: "Focus on banking & economy news",
    },
  ];

  const practiceItems: PracticeItem[] = [
    { id: generateId(), name: "Quant Practice Set", target: "20 min", completed: false, date: today },
    { id: generateId(), name: "Reasoning Mock Questions", target: "15 min", completed: false, date: today },
    { id: generateId(), name: "English Vocabulary", target: "10 min", completed: false, date: today },
    { id: generateId(), name: "Current Affairs Reading", target: "15 min", completed: false, date: today },
  ];

  const streak: StreakData = {
    currentStreak: 3,
    bestStreak: 7,
    lastActiveDate: yesterday,
    missedDays: 1,
  };

  saveTopics(topics);
  savePracticeItems(practiceItems);
  saveStreakData(streak);
  markSeeded();
}
