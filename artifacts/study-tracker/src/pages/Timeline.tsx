import { useState } from "react";
import { useTopics } from "@/hooks/useStudyData";
import { Topic } from "@/lib/storage";
import { isOverdue } from "@/lib/utils-study";
import { useToast } from "@/hooks/use-toast";
import TopicModal from "@/components/study/TopicModal";
import { format, isToday, isTomorrow } from "date-fns";
import { CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";

function TimelineGroup({
  title,
  topics,
  color,
  emptyMsg,
  onEdit,
}: {
  title: string;
  topics: Topic[];
  color: string;
  emptyMsg: string;
  onEdit: (t: Topic) => void;
}) {
  return (
    <div className="space-y-2">
      <h3 className={cn("font-semibold text-sm flex items-center gap-2", color)}>
        <span className={cn("w-2 h-2 rounded-full bg-current inline-block")} />
        {title} ({topics.length})
      </h3>
      {topics.length === 0 ? (
        <p className="text-xs text-muted-foreground pl-4">{emptyMsg}</p>
      ) : (
        <div className="space-y-1.5">
          {topics.map((t) => (
            <button
              key={t.id}
              onClick={() => onEdit(t)}
              className={cn(
                "w-full text-left flex items-center gap-3 p-3 rounded-lg border transition-all hover:shadow-sm",
                t.status === "Completed"
                  ? "bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-900/30 opacity-70"
                  : isOverdue(t)
                  ? "bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-900/30"
                  : "bg-card border-card-border hover:bg-accent/50"
              )}
              data-testid={`timeline-item-${t.id}`}
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.subject} · {t.status}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-muted-foreground">{format(new Date(t.targetDate), "dd MMM")}</p>
                <p className={cn("text-xs font-medium mt-0.5", {
                  "text-red-500": t.priority === "High",
                  "text-amber-500": t.priority === "Medium",
                  "text-green-500": t.priority === "Low",
                })}>{t.priority}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Timeline() {
  const { topics, updateTopic } = useTopics();
  const { toast } = useToast();
  const [editTopic, setEditTopic] = useState<Topic | null>(null);

  const today = new Date().toISOString().split("T")[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];

  const todayTopics = topics.filter((t) => t.targetDate === today && t.status !== "Completed");
  const overdueTopics = topics.filter((t) => isOverdue(t));
  const tomorrowTopics = topics.filter((t) => t.targetDate === tomorrow && t.status !== "Completed");
  const upcomingTopics = topics
    .filter((t) => t.targetDate > tomorrow && t.status !== "Completed")
    .sort((a, b) => a.targetDate.localeCompare(b.targetDate));

  const byDate: Record<string, Topic[]> = {};
  upcomingTopics.forEach((t) => {
    if (!byDate[t.targetDate]) byDate[t.targetDate] = [];
    byDate[t.targetDate].push(t);
  });

  function handleSaveTopic(data: Omit<Topic, "id" | "createdDate" | "revisionCount" | "revisionDates" | "lastRevised">) {
    if (editTopic) {
      updateTopic(editTopic.id, data);
      toast({ title: "Topic updated" });
    }
    setEditTopic(null);
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Timeline</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Topics grouped by deadline — click to edit</p>
      </div>

      <div className="space-y-6">
        {overdueTopics.length > 0 && (
          <TimelineGroup
            title="Overdue"
            topics={overdueTopics}
            color="text-red-500"
            emptyMsg=""
            onEdit={setEditTopic}
          />
        )}

        <TimelineGroup
          title="Today"
          topics={todayTopics}
          color="text-blue-500"
          emptyMsg="No topics due today. Great!"
          onEdit={setEditTopic}
        />

        <TimelineGroup
          title="Tomorrow"
          topics={tomorrowTopics}
          color="text-indigo-500"
          emptyMsg="No topics due tomorrow."
          onEdit={setEditTopic}
        />

        {Object.keys(byDate).length > 0 ? (
          <div className="space-y-4">
            <h3 className="font-semibold text-sm text-muted-foreground flex items-center gap-2">
              <CalendarDays size={14} />
              Upcoming
            </h3>
            {Object.entries(byDate).map(([date, dateTopics]) => (
              <div key={date} className="space-y-1.5">
                <p className="text-xs font-semibold text-muted-foreground pl-1">
                  {format(new Date(date), "EEEE, dd MMM yyyy")}
                </p>
                {dateTopics.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setEditTopic(t)}
                    className="w-full text-left flex items-center gap-3 p-3 rounded-lg border border-card-border bg-card hover:bg-accent/50 transition-all"
                    data-testid={`timeline-upcoming-${t.id}`}
                  >
                    <span className="w-2 h-2 rounded-full bg-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.subject} · {t.status}</p>
                    </div>
                    <span className={cn("text-xs font-medium", {
                      "text-red-500": t.priority === "High",
                      "text-amber-500": t.priority === "Medium",
                      "text-green-500": t.priority === "Low",
                    })}>{t.priority}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        ) : upcomingTopics.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <CalendarDays size={32} className="mx-auto mb-2 opacity-30" />
            <p className="text-sm">No upcoming topics scheduled.</p>
          </div>
        )}
      </div>

      <TopicModal
        open={!!editTopic}
        onClose={() => setEditTopic(null)}
        onSave={handleSaveTopic}
        initialData={editTopic}
      />
    </div>
  );
}
