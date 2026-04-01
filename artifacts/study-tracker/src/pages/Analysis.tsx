import { useTopics, usePractice, useStreak } from "@/hooks/useStudyData";
import {
  getCompletedTopics, getOverdueTopics, getSubjectProgress,
  computeProductivityScore, getWeeklyData, getAverageRevisions,
  getAverageDelayDays, SUBJECTS, getRevisionStrength
} from "@/lib/utils-study";
import { cn } from "@/lib/utils";
import { Flame, Trophy, TrendingUp, Target, AlertTriangle, RotateCcw, BarChart3 } from "lucide-react";

function StatCard({ label, value, subtext, color }: { label: string; value: string | number; subtext?: string; color?: string }) {
  return (
    <div className="bg-card border border-card-border rounded-lg p-4 text-center" data-testid={`analysis-stat-${label.toLowerCase().replace(/\s+/g, "-")}`}>
      <p className={cn("text-3xl font-bold", color || "text-foreground")}>{value}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
      {subtext && <p className="text-xs font-medium text-muted-foreground mt-1">{subtext}</p>}
    </div>
  );
}

export default function Analysis() {
  const { topics } = useTopics();
  const { items: practiceItems } = usePractice();
  const { streak } = useStreak();

  const completed = getCompletedTopics(topics);
  const overdue = getOverdueTopics(topics);
  const prodScore = computeProductivityScore(topics, practiceItems, streak);
  const weeklyData = getWeeklyData(topics, practiceItems);
  const avgRevisions = getAverageRevisions(topics);
  const avgDelay = getAverageDelayDays(topics);
  const neverRevised = topics.filter((t) => t.revisionCount === 0).length;
  const mostRevised = [...topics].sort((a, b) => b.revisionCount - a.revisionCount).slice(0, 3);

  const completedPct = topics.length > 0 ? Math.round((completed.length / topics.length) * 100) : 0;
  const pendingPct = 100 - completedPct;

  const weakSubjects = SUBJECTS.map((s) => {
    const { total, completed: comp } = getSubjectProgress(topics, s);
    return { subject: s, pct: total > 0 ? Math.round((comp / total) * 100) : 0, total };
  }).filter((s) => s.total > 0).sort((a, b) => a.pct - b.pct);

  const maxWeeklyTopics = Math.max(...weeklyData.map((d) => d.completedTopics), 1);

  const scoreColor = prodScore >= 70 ? "text-green-500" : prodScore >= 40 ? "text-amber-500" : "text-red-500";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Analysis Dashboard</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Insights into your study performance</p>
      </div>

      <div className="bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-lg p-4">
        <div className="flex items-center gap-4">
          <div className="text-center">
            <div className={cn("text-5xl font-black", scoreColor)} data-testid="stat-productivity-score">{prodScore}</div>
            <p className="text-xs text-muted-foreground">Productivity Score</p>
          </div>
          <div className="flex-1 space-y-2">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">Task completion</span>
                <span className="font-medium">{completedPct}%</span>
              </div>
              <div className="bg-muted rounded-full h-2">
                <div className="bg-primary h-2 rounded-full" style={{ width: `${completedPct}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">Consistency (streak)</span>
                <span className="font-medium">{streak.currentStreak} days</span>
              </div>
              <div className="bg-muted rounded-full h-2">
                <div className="bg-amber-500 h-2 rounded-full" style={{ width: `${Math.min(streak.currentStreak * 10, 100)}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Total Topics" value={topics.length} />
        <StatCard label="Completed" value={`${completedPct}%`} color="text-green-500" subtext={`${completed.length} topics`} />
        <StatCard label="Pending" value={`${pendingPct}%`} color="text-amber-500" />
        <StatCard label="Overdue" value={overdue.length} color="text-red-500" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Current Streak" value={streak.currentStreak} subtext="days" color="text-amber-500" />
        <StatCard label="Best Streak" value={streak.bestStreak} subtext="days" />
        <StatCard label="Missed Days" value={streak.missedDays} color={streak.missedDays > 3 ? "text-red-500" : "text-foreground"} />
        <StatCard label="Avg Revisions" value={avgRevisions} subtext="per topic" />
      </div>

      <div className="bg-card border border-card-border rounded-lg p-4 space-y-3">
        <h3 className="font-semibold text-sm text-foreground flex items-center gap-2">
          <BarChart3 size={16} />
          Weekly Performance (Topics Completed)
        </h3>
        <div className="flex items-end gap-2 h-24">
          {weeklyData.map((day) => (
            <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
              <div className="flex-1 w-full flex items-end">
                <div
                  className={cn("w-full rounded-sm transition-all", day.date === new Date().toISOString().split("T")[0] ? "bg-primary" : "bg-muted-foreground/30")}
                  style={{ height: `${(day.completedTopics / maxWeeklyTopics) * 100}%`, minHeight: day.completedTopics > 0 ? "4px" : "0" }}
                  data-testid={`bar-weekly-${day.dayName.toLowerCase()}`}
                />
              </div>
              <span className="text-xs text-muted-foreground">{day.dayName}</span>
              <span className="text-xs font-medium text-foreground">{day.completedTopics}</span>
            </div>
          ))}
        </div>
      </div>

      {weakSubjects.length > 0 && (
        <div className="bg-card border border-card-border rounded-lg p-4 space-y-3">
          <h3 className="font-semibold text-sm text-foreground flex items-center gap-2">
            <AlertTriangle size={16} className="text-amber-500" />
            Subject Performance
          </h3>
          <div className="space-y-3">
            {weakSubjects.map(({ subject, pct }) => (
              <div key={subject}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-foreground">{subject}</span>
                  <span className={cn("font-bold", pct < 40 ? "text-red-500" : pct < 70 ? "text-amber-500" : "text-green-500")}>{pct}%</span>
                </div>
                <div className="bg-muted rounded-full h-2">
                  <div
                    className={cn("h-2 rounded-full transition-all", pct < 40 ? "bg-red-500" : pct < 70 ? "bg-amber-500" : "bg-green-500")}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-card border border-card-border rounded-lg p-4 space-y-3">
          <h3 className="font-semibold text-sm text-foreground flex items-center gap-2">
            <RotateCcw size={16} />
            Revision Analysis
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Never revised</span>
              <span className={cn("font-medium", neverRevised > 0 ? "text-red-500" : "text-green-500")}>{neverRevised} topics</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Avg per topic</span>
              <span className="font-medium text-foreground">{avgRevisions}</span>
            </div>
            {mostRevised.length > 0 && (
              <div>
                <p className="text-muted-foreground mb-1">Most revised:</p>
                {mostRevised.map((t) => (
                  <div key={t.id} className="flex justify-between text-xs py-0.5">
                    <span className="text-foreground truncate">{t.name}</span>
                    <span className="font-medium text-green-500 shrink-0 ml-2">{t.revisionCount}x</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-card border border-card-border rounded-lg p-4 space-y-3">
          <h3 className="font-semibold text-sm text-foreground flex items-center gap-2">
            <AlertTriangle size={16} className="text-red-500" />
            Delay Analysis
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Overdue topics</span>
              <span className={cn("font-medium", overdue.length > 0 ? "text-red-500" : "text-green-500")}>{overdue.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Avg delay</span>
              <span className="font-medium text-foreground">{avgDelay} days</span>
            </div>
            {overdue.length > 0 && (
              <div>
                <p className="text-muted-foreground mb-1">Most overdue:</p>
                {overdue.slice(0, 3).map((t) => (
                  <div key={t.id} className="flex justify-between text-xs py-0.5">
                    <span className="text-foreground truncate">{t.name}</span>
                    <span className="font-medium text-red-500 shrink-0 ml-2">{t.subject}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
