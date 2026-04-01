import { Topic } from "@/lib/storage";
import { isOverdue, getRevisionStrength } from "@/lib/utils-study";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, RotateCcw, Edit, Trash2, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface TopicCardProps {
  topic: Topic;
  onMarkComplete: (id: string) => void;
  onMarkInProgress: (id: string) => void;
  onRevise: (id: string) => void;
  onEdit: (topic: Topic) => void;
  onDelete: (id: string) => void;
}

const PRIORITY_COLOR: Record<string, string> = {
  High: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  Medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  Low: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
};

const STATUS_COLOR: Record<string, string> = {
  "Not Started": "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
  "In Progress": "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  Completed: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
};

const STRENGTH_COLOR: Record<string, string> = {
  weak: "text-red-500",
  average: "text-amber-500",
  strong: "text-green-500",
};

export default function TopicCard({ topic, onMarkComplete, onMarkInProgress, onRevise, onEdit, onDelete }: TopicCardProps) {
  const overdue = isOverdue(topic);
  const strength = getRevisionStrength(topic.revisionCount);

  return (
    <div
      className={cn(
        "bg-card border rounded-lg p-4 flex flex-col gap-3 transition-all hover:shadow-md",
        overdue ? "border-destructive/50" : "border-card-border"
      )}
      data-testid={`card-topic-${topic.id}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm text-foreground truncate">{topic.name}</h3>
          {topic.notes && (
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{topic.notes}</p>
          )}
        </div>
        <div className="flex gap-1 shrink-0">
          <button
            onClick={() => onEdit(topic)}
            className="p-1.5 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
            data-testid={`btn-edit-topic-${topic.id}`}
          >
            <Edit size={14} />
          </button>
          <button
            onClick={() => onDelete(topic.id)}
            className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
            data-testid={`btn-delete-topic-${topic.id}`}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", STATUS_COLOR[topic.status])}>
          {topic.status}
        </span>
        <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", PRIORITY_COLOR[topic.priority])}>
          {topic.priority}
        </span>
        {overdue && (
          <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
            Overdue
          </span>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Clock size={12} />
            {format(new Date(topic.targetDate), "dd MMM")}
          </span>
          <span className={cn("flex items-center gap-1 font-medium", STRENGTH_COLOR[strength])}>
            <RotateCcw size={12} />
            {topic.revisionCount}x
          </span>
        </div>
        {topic.lastRevised && (
          <span>Last: {format(new Date(topic.lastRevised), "dd MMM")}</span>
        )}
      </div>

      <div className="flex gap-2 pt-1">
        {topic.status !== "Completed" && (
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs flex-1"
            onClick={() => onMarkComplete(topic.id)}
            data-testid={`btn-complete-topic-${topic.id}`}
          >
            <CheckCircle size={12} className="mr-1" />
            Complete
          </Button>
        )}
        {topic.status === "Not Started" && (
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs flex-1"
            onClick={() => onMarkInProgress(topic.id)}
            data-testid={`btn-inprogress-topic-${topic.id}`}
          >
            <Play size={12} className="mr-1" />
            Start
          </Button>
        )}
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-xs"
          onClick={() => onRevise(topic.id)}
          data-testid={`btn-revise-topic-${topic.id}`}
        >
          <RotateCcw size={12} className="mr-1" />
          Revise
        </Button>
      </div>
    </div>
  );
}
