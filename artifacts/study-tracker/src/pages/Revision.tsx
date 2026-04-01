import { useState } from "react";
import { useTopics } from "@/hooks/useStudyData";
import { getRevisionStrength, needsRevision, getAverageRevisions, SUBJECTS } from "@/lib/utils-study";
import { useToast } from "@/hooks/use-toast";
import { RotateCcw, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Topic } from "@/lib/storage";

interface RevisionCardProps {
  topic: Topic;
  onRevise: (id: string) => void;
}

function RevisionCard({ topic, onRevise }: RevisionCardProps) {
  const strength = getRevisionStrength(topic.revisionCount);
  const needsRev = needsRevision(topic);
  const [expanded, setExpanded] = useState(false);

  const strengthConfig = {
    weak: { label: "Weak", color: "text-red-500", bg: "bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-900/30" },
    average: { label: "Average", color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-900/30" },
    strong: { label: "Strong", color: "text-green-500", bg: "bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-900/30" },
  };
  const sc = strengthConfig[strength];

  return (
    <div className={cn("border rounded-lg p-3 transition-all", sc.bg)} data-testid={`card-revision-${topic.id}`}>
      <div className="flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm text-foreground truncate">{topic.name}</span>
            <span className="text-xs text-muted-foreground">{topic.subject}</span>
            {needsRev && (
              <span className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 font-medium">
                <AlertTriangle size={11} />
                Due for revision
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
            <span className={cn("font-medium", sc.color)}>
              {topic.revisionCount} revision{topic.revisionCount !== 1 ? "s" : ""}
            </span>
            {topic.lastRevised && (
              <span>Last: {format(new Date(topic.lastRevised), "dd MMM")}</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setExpanded((e) => !e)}
            className="text-xs text-muted-foreground hover:text-foreground"
            data-testid={`btn-expand-revision-${topic.id}`}
          >
            {expanded ? "Hide" : "History"}
          </button>
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs"
            onClick={() => onRevise(topic.id)}
            data-testid={`btn-revise-${topic.id}`}
          >
            <RotateCcw size={12} className="mr-1" />
            Revise
          </Button>
        </div>
      </div>
      {expanded && topic.revisionDates.length > 0 && (
        <div className="mt-3 pt-3 border-t border-current/10">
          <p className="text-xs text-muted-foreground font-medium mb-1">Revision History</p>
          <div className="flex flex-wrap gap-1.5">
            {topic.revisionDates.map((d, i) => (
              <span key={i} className="text-xs bg-card px-2 py-0.5 rounded border border-card-border">
                {format(new Date(d), "dd MMM yyyy")}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Revision() {
  const { topics, reviseTopic } = useTopics();
  const { toast } = useToast();

  function handleRevise(id: string) {
    reviseTopic(id);
    toast({ title: "Revision logged!" });
  }

  const weak = topics.filter((t) => getRevisionStrength(t.revisionCount) === "weak" && t.status !== "Completed");
  const average = topics.filter((t) => getRevisionStrength(t.revisionCount) === "average");
  const strong = topics.filter((t) => getRevisionStrength(t.revisionCount) === "strong");
  const avgRevisions = getAverageRevisions(topics);
  const neverRevised = topics.filter((t) => t.revisionCount === 0).length;
  const needRevision = topics.filter(needsRevision);

  const subjectRevision = SUBJECTS.map((s) => {
    const subTopics = topics.filter((t) => t.subject === s);
    const avg = subTopics.length > 0 ? (subTopics.reduce((sum, t) => sum + t.revisionCount, 0) / subTopics.length).toFixed(1) : "0";
    return { subject: s, avg, count: subTopics.length };
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Revision System</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Track and strengthen your knowledge</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-card border border-card-border rounded-lg p-3 text-center" data-testid="stat-avg-revisions">
          <p className="text-2xl font-bold text-foreground">{avgRevisions}</p>
          <p className="text-xs text-muted-foreground">Avg revisions/topic</p>
        </div>
        <div className="bg-card border border-card-border rounded-lg p-3 text-center" data-testid="stat-never-revised">
          <p className="text-2xl font-bold text-red-500">{neverRevised}</p>
          <p className="text-xs text-muted-foreground">Never revised</p>
        </div>
        <div className="bg-card border border-card-border rounded-lg p-3 text-center" data-testid="stat-needs-revision">
          <p className="text-2xl font-bold text-amber-500">{needRevision.length}</p>
          <p className="text-xs text-muted-foreground">Due for revision</p>
        </div>
        <div className="bg-card border border-card-border rounded-lg p-3 text-center" data-testid="stat-strong-topics">
          <p className="text-2xl font-bold text-green-500">{strong.length}</p>
          <p className="text-xs text-muted-foreground">Strong topics</p>
        </div>
      </div>

      <div className="bg-card border border-card-border rounded-lg p-4 space-y-3">
        <h3 className="font-semibold text-sm text-foreground">Subject Revision Averages</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {subjectRevision.map(({ subject, avg }) => (
            <div key={subject} className="text-center" data-testid={`stat-subject-revision-${subject.toLowerCase()}`}>
              <p className="text-lg font-bold text-foreground">{avg}</p>
              <p className="text-xs text-muted-foreground">{subject}</p>
            </div>
          ))}
        </div>
      </div>

      {weak.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-semibold text-sm flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500 inline-block" />
            <span className="text-foreground">Weak — 0 Revisions ({weak.length})</span>
          </h3>
          <div className="space-y-2">
            {weak.map((t) => (
              <RevisionCard key={t.id} topic={t} onRevise={handleRevise} />
            ))}
          </div>
        </div>
      )}

      {average.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-semibold text-sm flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" />
            <span className="text-foreground">Average — 1-2 Revisions ({average.length})</span>
          </h3>
          <div className="space-y-2">
            {average.map((t) => (
              <RevisionCard key={t.id} topic={t} onRevise={handleRevise} />
            ))}
          </div>
        </div>
      )}

      {strong.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-semibold text-sm flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-green-500 inline-block" />
            <span className="text-foreground">Strong — 3+ Revisions ({strong.length})</span>
          </h3>
          <div className="space-y-2">
            {strong.map((t) => (
              <RevisionCard key={t.id} topic={t} onRevise={handleRevise} />
            ))}
          </div>
        </div>
      )}

      {topics.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-sm">No topics yet. Add topics to track revision.</p>
        </div>
      )}
    </div>
  );
}
