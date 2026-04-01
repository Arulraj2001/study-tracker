import { useState, useMemo } from "react";
import { useTopics } from "@/hooks/useStudyData";
import { Topic, Subject } from "@/lib/storage";
import { isOverdue, getSubjectProgress, parseQuickAdd, SUBJECTS, PRIORITY_ORDER, STATUS_ORDER } from "@/lib/utils-study";
import { useToast } from "@/hooks/use-toast";
import TopicCard from "@/components/study/TopicCard";
import TopicModal from "@/components/study/TopicModal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Search, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

type FilterType = "all" | "completed" | "pending" | "in-progress" | "overdue";
type SortType = "date" | "revision" | "priority" | "status";

const SUBJECT_COLORS: Record<string, string> = {
  Quant: "bg-blue-500",
  Reasoning: "bg-purple-500",
  English: "bg-green-500",
  GK: "bg-amber-500",
};

export default function Topics() {
  const { topics, addTopic, updateTopic, deleteTopic, reviseTopic } = useTopics();
  const { toast } = useToast();
  const [activeSubject, setActiveSubject] = useState<Subject>("Quant");
  const [filter, setFilter] = useState<FilterType>("all");
  const [sort, setSort] = useState<SortType>("date");
  const [search, setSearch] = useState("");
  const [quickAdd, setQuickAdd] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editTopic, setEditTopic] = useState<Topic | null>(null);

  const subjectTopics = topics.filter((t) => t.subject === activeSubject);
  const progress = getSubjectProgress(topics, activeSubject);

  const filtered = useMemo(() => {
    let list = subjectTopics;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((t) => t.name.toLowerCase().includes(q) || t.notes.toLowerCase().includes(q));
    }
    switch (filter) {
      case "completed": list = list.filter((t) => t.status === "Completed"); break;
      case "pending": list = list.filter((t) => t.status !== "Completed"); break;
      case "in-progress": list = list.filter((t) => t.status === "In Progress"); break;
      case "overdue": list = list.filter(isOverdue); break;
    }
    const sorted = [...list];
    switch (sort) {
      case "date": sorted.sort((a, b) => a.targetDate.localeCompare(b.targetDate)); break;
      case "revision": sorted.sort((a, b) => b.revisionCount - a.revisionCount); break;
      case "priority": sorted.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]); break;
      case "status": sorted.sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]); break;
    }
    return sorted;
  }, [subjectTopics, filter, sort, search]);

  function handleQuickAdd() {
    const input = quickAdd.trim();
    if (!input) return;
    const parsed = parseQuickAdd(input);
    const subject = SUBJECTS.includes(parsed.subject as Subject) ? parsed.subject as Subject : activeSubject;
    addTopic({
      name: parsed.name,
      subject,
      priority: (["High", "Medium", "Low"].includes(parsed.priority) ? parsed.priority : "Medium") as Topic["priority"],
      status: "Not Started",
      targetDate: new Date().toISOString().split("T")[0],
      notes: "",
    });
    setQuickAdd("");
    toast({ title: `Topic "${parsed.name}" added` });
  }

  function handleSaveTopic(data: Omit<Topic, "id" | "createdDate" | "revisionCount" | "revisionDates" | "lastRevised">) {
    if (editTopic) {
      updateTopic(editTopic.id, data);
      toast({ title: "Topic updated" });
    } else {
      addTopic(data);
      toast({ title: "Topic added" });
    }
    setEditTopic(null);
  }

  function handleEdit(topic: Topic) {
    setEditTopic(topic);
    setModalOpen(true);
  }

  function handleDelete(id: string) {
    deleteTopic(id);
    toast({ title: "Topic deleted" });
  }

  function handleRevise(id: string) {
    reviseTopic(id);
    toast({ title: "Revision logged!" });
  }

  function handleMarkComplete(id: string) {
    updateTopic(id, { status: "Completed" });
    toast({ title: "Topic marked complete!" });
  }

  function handleMarkInProgress(id: string) {
    updateTopic(id, { status: "In Progress" });
    toast({ title: "Topic started" });
  }

  const pct = progress.total > 0 ? Math.round((progress.completed / progress.total) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Topic Tracker</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Manage and track all your topics</p>
        </div>
        <Button
          onClick={() => { setEditTopic(null); setModalOpen(true); }}
          data-testid="btn-add-topic"
          size="sm"
        >
          <Plus size={16} className="mr-1" />
          Add Topic
        </Button>
      </div>

      <Tabs value={activeSubject} onValueChange={(v) => setActiveSubject(v as Subject)}>
        <TabsList className="w-full">
          {SUBJECTS.map((s) => (
            <TabsTrigger key={s} value={s} className="flex-1 text-xs" data-testid={`tab-subject-${s.toLowerCase()}`}>
              {s}
            </TabsTrigger>
          ))}
        </TabsList>

        {SUBJECTS.map((subject) => (
          <TabsContent key={subject} value={subject} className="mt-4 space-y-4">
            <div className="bg-card border border-card-border rounded-lg p-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium text-foreground">{subject} Progress</span>
                <span className="text-muted-foreground">{progress.completed}/{progress.total} completed</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className={cn("h-2 rounded-full transition-all", SUBJECT_COLORS[subject])}
                  style={{ width: `${pct}%` }}
                  data-testid={`progress-${subject.toLowerCase()}`}
                />
              </div>
            </div>

            <div className="flex gap-2 items-center">
              <div className="flex-1 relative">
                <Zap size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder={`Quick add: e.g. Simplification [${subject}] [High]`}
                  className="pl-8 h-9 text-sm"
                  value={quickAdd}
                  onChange={(e) => setQuickAdd(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleQuickAdd()}
                  data-testid="input-quick-add"
                />
              </div>
              <Button size="sm" variant="outline" onClick={handleQuickAdd} data-testid="btn-quick-add">
                Add
              </Button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search topics..."
                  className="pl-8 h-9 text-sm"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  data-testid="input-search-topics"
                />
              </div>
              <div className="flex gap-2">
                <Select value={filter} onValueChange={(v) => setFilter(v as FilterType)}>
                  <SelectTrigger className="h-9 w-36" data-testid="select-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={sort} onValueChange={(v) => setSort(v as SortType)}>
                  <SelectTrigger className="h-9 w-36" data-testid="select-sort">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date">By Date</SelectItem>
                    <SelectItem value="revision">By Revision</SelectItem>
                    <SelectItem value="priority">By Priority</SelectItem>
                    <SelectItem value="status">By Status</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <p className="text-sm">No topics found. Add your first topic!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filtered.map((topic) => (
                  <TopicCard
                    key={topic.id}
                    topic={topic}
                    onMarkComplete={handleMarkComplete}
                    onMarkInProgress={handleMarkInProgress}
                    onRevise={handleRevise}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>

      <button
        onClick={() => { setEditTopic(null); setModalOpen(true); }}
        className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg hover:bg-primary/90 flex items-center justify-center transition-all hover:scale-105"
        data-testid="btn-fab-add-topic"
      >
        <Plus size={24} />
      </button>

      <TopicModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditTopic(null); }}
        onSave={handleSaveTopic}
        initialData={editTopic}
        defaultSubject={activeSubject}
      />
    </div>
  );
}
