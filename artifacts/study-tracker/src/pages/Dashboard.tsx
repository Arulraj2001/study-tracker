import { useTopics, usePractice, useStreak } from "@/hooks/useStudyData";
import {
  getOverdueTopics, getDueTodayTopics, getSubjectProgress,
  getPracticeCompletionToday, getMotivationalMessage,
  getCompletedTopics, getPendingTopics, SUBJECTS
} from "@/lib/utils-study";
import { yesterdayStr, todayStr } from "@/lib/utils-study";
import { cn } from "@/lib/utils";
import { Flame, Trophy, BookOpen, CheckCircle, Clock, AlertTriangle, TrendingUp } from "lucide-react";

const SUBJECT_COLORS: Record<string, string> = {
  Quant: "bg-blue-500",
  Reasoning: "bg-purple-500",
  English: "bg-green-500",
  GK: "bg-amber-500",
};

function StatCard({ icon: Icon, label, value, color }: { icon: React.ElementType; label: string; value: number | string; color: string }) {
  return (
    <div className="bg-card border border-card-border rounded-lg p-4 flex items-center gap-3" data-testid={`stat-${label.toLowerCase().replace(/\s+/g, "-")}`}>
      <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", color)}>
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold text-foreground">{value}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { topics } = useTopics();
  const { items } = usePractice();
  const { streak } = useStreak();

  const overdue = getOverdueTopics(topics);
  const dueToday = getDueTodayTopics(topics);
  const completed = getCompletedTopics(topics);
  const pending = getPendingTopics(topics);
  const practiceCompletion = getPracticeCompletionToday(items);
  const overallPercent = topics.length > 0 ? Math.round((completed.length / topics.length) * 100) : 0;
  const yesterday = yesterdayStr();
  const todayDate = todayStr();

  const yesterdayCompleted = topics.filter(
    (t) => t.status === "Completed" && t.targetDate === yesterday
  ).length;
  const yesterdayMissed = topics.filter(
    (t) => t.targetDate === yesterday && t.status !== "Completed"
  ).length;

  const motivationMsg = getMotivationalMessage(streak);
  const todayFocusItems = [...overdue, ...dueToday].filter(
    (t, idx, arr) => arr.findIndex((x) => x.id === t.id) === idx
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Dashboard</h2>
        <p className="text-sm text-muted-foreground mt-0.5">{new Date().toLocaleDateString("en", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
      </div>

      <div className="bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-lg p-4 flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Flame size={28} className="text-amber-500" />
          <div>
            <p className="text-3xl font-bold text-foreground">{streak.currentStreak}</p>
            <p className="text-xs text-muted-foreground">day streak</p>
          </div>
        </div>
        <div className="h-10 w-px bg-border" />
        <div className="flex items-center gap-2">
          <Trophy size={22} className="text-primary" />
          <div>
            <p className="text-2xl font-bold text-foreground">{streak.bestStreak}</p>
            <p className="text-xs text-muted-foreground">best streak</p>
          </div>
        </div>
        <div className="ml-auto text-sm text-muted-foreground italic max-w-xs text-right hidden sm:block">
          {motivationMsg}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard icon={BookOpen} label="Total Topics" value={topics.length} color="bg-blue-500" />
        <StatCard icon={CheckCircle} label="Completed" value={completed.length} color="bg-green-500" />
        <StatCard icon={Clock} label="Pending" value={pending.length} color="bg-amber-500" />
        <StatCard icon={AlertTriangle} label="Overdue" value={overdue.length} color="bg-red-500" />
      </div>

      <div className="bg-card border border-card-border rounded-lg p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm text-foreground">Overall Progress</h3>
          <span className="text-sm font-bold text-primary">{overallPercent}%</span>
        </div>
        <div className="w-full bg-muted rounded-full h-3">
          <div
            className="bg-primary h-3 rounded-full transition-all duration-500"
            style={{ width: `${overallPercent}%` }}
            data-testid="progress-overall"
          />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
          {SUBJECTS.map((subject) => {
            const { total, completed: comp } = getSubjectProgress(topics, subject);
            const pct = total > 0 ? Math.round((comp / total) * 100) : 0;
            return (
              <div key={subject} data-testid={`progress-subject-${subject.toLowerCase()}`}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">{subject}</span>
                  <span className="font-medium text-foreground">{comp}/{total}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-1.5">
                  <div
                    className={cn("h-1.5 rounded-full transition-all duration-500", SUBJECT_COLORS[subject])}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-card border border-primary/20 rounded-lg p-4 space-y-3">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <TrendingUp size={16} className="text-primary" />
          Today&apos;s Focus
        </h3>
        <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-md">
          <div className="text-sm text-muted-foreground">Daily Practice</div>
          <div className="ml-auto flex items-center gap-2">
            <div className="w-24 bg-muted rounded-full h-2">
              <div
                className={cn("h-2 rounded-full transition-all", practiceCompletion.total > 0 && practiceCompletion.completed === practiceCompletion.total ? "bg-green-500" : "bg-primary")}
                style={{ width: practiceCompletion.total > 0 ? `${(practiceCompletion.completed / practiceCompletion.total) * 100}%` : "0%" }}
              />
            </div>
            <span className="text-sm font-medium">{practiceCompletion.completed}/{practiceCompletion.total}</span>
          </div>
        </div>
        {todayFocusItems.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-2">No pending topics for today. Keep going!</p>
        ) : (
          <div className="space-y-2">
            {todayFocusItems.map((t) => {
              const isOv = t.targetDate < todayDate;
              return (
                <div
                  key={t.id}
                  className={cn(
                    "flex items-center gap-3 p-2.5 rounded-md text-sm",
                    isOv ? "bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/30" : "bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-900/30"
                  )}
                  data-testid={`focus-item-${t.id}`}
                >
                  <span className={cn("w-2 h-2 rounded-full shrink-0", isOv ? "bg-red-500" : "bg-blue-500")} />
                  <span className="flex-1 font-medium text-foreground truncate">{t.name}</span>
                  <span className="text-xs text-muted-foreground shrink-0">{t.subject}</span>
                  {isOv && <span className="text-xs font-medium text-red-600 dark:text-red-400">Overdue</span>}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="bg-card border border-card-border rounded-lg p-4 space-y-2">
        <h3 className="font-semibold text-foreground text-sm">Yesterday&apos;s Summary</h3>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <CheckCircle size={16} className="text-green-500" />
            <span className="text-sm text-foreground">{yesterdayCompleted} completed</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-amber-500" />
            <span className="text-sm text-foreground">{yesterdayMissed} missed</span>
          </div>
        </div>
      </div>
    </div>
  );
}
