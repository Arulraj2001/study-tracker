import { useState } from "react";
import { useMistakes } from "@/hooks/useStudyData";
import { Mistake, Subject } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertTriangle, Plus, Trash2, Edit, RefreshCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { SUBJECTS } from "@/lib/utils-study";

const schema = z.object({
  subject: z.enum(["Quant", "Reasoning", "English", "GK"]),
  topic: z.string().min(1, "Topic is required"),
  description: z.string().min(1, "Description is required"),
  correctConcept: z.string().min(1, "Correct concept is required"),
  isRepeated: z.boolean(),
});

type FormData = z.infer<typeof schema>;

const SUBJECT_COLORS: Record<string, string> = {
  Quant: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  Reasoning: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  English: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  GK: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
};

export default function Mistakes() {
  const { mistakes, addMistake, updateMistake, deleteMistake } = useMistakes();
  const { toast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editMistake, setEditMistake] = useState<Mistake | null>(null);
  const [filterSubject, setFilterSubject] = useState<"all" | Subject>("all");
  const [filterRepeated, setFilterRepeated] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { subject: "Quant", topic: "", description: "", correctConcept: "", isRepeated: false },
  });

  function openAdd() {
    setEditMistake(null);
    form.reset({ subject: "Quant", topic: "", description: "", correctConcept: "", isRepeated: false });
    setModalOpen(true);
  }

  function openEdit(m: Mistake) {
    setEditMistake(m);
    form.reset({ subject: m.subject, topic: m.topic, description: m.description, correctConcept: m.correctConcept, isRepeated: m.isRepeated });
    setModalOpen(true);
  }

  function onSubmit(data: FormData) {
    if (editMistake) {
      updateMistake(editMistake.id, data);
      toast({ title: "Mistake updated" });
    } else {
      addMistake(data);
      toast({ title: "Mistake recorded" });
    }
    setModalOpen(false);
  }

  function handleDelete(id: string) {
    deleteMistake(id);
    toast({ title: "Mistake removed" });
  }

  function handleToggleRepeated(id: string, current: boolean) {
    updateMistake(id, { isRepeated: !current });
  }

  const filtered = mistakes.filter((m) => {
    if (filterSubject !== "all" && m.subject !== filterSubject) return false;
    if (filterRepeated && !m.isRepeated) return false;
    return true;
  });

  const totalMistakes = mistakes.length;
  const repeatedMistakes = mistakes.filter((m) => m.isRepeated).length;
  const subjectCounts = SUBJECTS.map((s) => ({
    subject: s,
    count: mistakes.filter((m) => m.subject === s).length,
  })).filter((s) => s.count > 0).sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Mistake Tracker</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Learn from every mistake</p>
        </div>
        <Button onClick={openAdd} size="sm" data-testid="btn-add-mistake">
          <Plus size={16} className="mr-1" />
          Add Mistake
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-card border border-card-border rounded-lg p-3 text-center">
          <p className="text-2xl font-bold text-foreground">{totalMistakes}</p>
          <p className="text-xs text-muted-foreground">Total mistakes</p>
        </div>
        <div className="bg-card border border-card-border rounded-lg p-3 text-center">
          <p className="text-2xl font-bold text-red-500">{repeatedMistakes}</p>
          <p className="text-xs text-muted-foreground">Repeated</p>
        </div>
        {subjectCounts.slice(0, 2).map(({ subject, count }) => (
          <div key={subject} className="bg-card border border-card-border rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-foreground">{count}</p>
            <p className="text-xs text-muted-foreground">{subject} mistakes</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        <Select value={filterSubject} onValueChange={(v) => setFilterSubject(v as "all" | Subject)}>
          <SelectTrigger className="h-9 w-36" data-testid="select-filter-subject">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Subjects</SelectItem>
            {SUBJECTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <button
          onClick={() => setFilterRepeated((f) => !f)}
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-md border text-sm transition-colors",
            filterRepeated
              ? "bg-red-50 border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-900/40 dark:text-red-400"
              : "bg-card border-card-border text-muted-foreground hover:text-foreground"
          )}
          data-testid="btn-filter-repeated"
        >
          <RefreshCcw size={14} />
          Repeated only
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <AlertTriangle size={32} className="mx-auto mb-2 opacity-30" />
          <p className="text-sm">No mistakes recorded yet. Add your first!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((m) => (
            <div
              key={m.id}
              className={cn(
                "bg-card border rounded-lg p-4 space-y-2 transition-all",
                m.isRepeated ? "border-red-200 dark:border-red-900/40" : "border-card-border"
              )}
              data-testid={`card-mistake-${m.id}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", SUBJECT_COLORS[m.subject])}>
                      {m.subject}
                    </span>
                    <span className="text-sm font-semibold text-foreground">{m.topic}</span>
                    {m.isRepeated && (
                      <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 flex items-center gap-1">
                        <RefreshCcw size={10} />
                        Repeated
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{format(new Date(m.date), "dd MMM yyyy")}</p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => openEdit(m)}
                    className="p-1.5 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                    data-testid={`btn-edit-mistake-${m.id}`}
                  >
                    <Edit size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(m.id)}
                    className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                    data-testid={`btn-delete-mistake-${m.id}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="space-y-1.5 text-sm">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Mistake</p>
                  <p className="text-foreground text-sm">{m.description}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Correct Concept</p>
                  <p className="text-green-600 dark:text-green-400 text-sm">{m.correctConcept}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <Switch
                  checked={m.isRepeated}
                  onCheckedChange={() => handleToggleRepeated(m.id, m.isRepeated)}
                  data-testid={`toggle-repeated-${m.id}`}
                />
                <span className="text-xs text-muted-foreground">Mark as repeated</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        onClick={openAdd}
        className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg hover:bg-primary/90 flex items-center justify-center transition-all hover:scale-105"
        data-testid="btn-fab-add-mistake"
      >
        <Plus size={24} />
      </button>

      <Dialog open={modalOpen} onOpenChange={(v) => !v && setModalOpen(false)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editMistake ? "Edit Mistake" : "Record Mistake"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-mistake-subject">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {SUBJECTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="topic"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Topic</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Percentage" {...field} data-testid="input-mistake-topic" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mistake Description</FormLabel>
                    <FormControl>
                      <Textarea placeholder="What went wrong?" rows={2} {...field} data-testid="input-mistake-description" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="correctConcept"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Correct Concept</FormLabel>
                    <FormControl>
                      <Textarea placeholder="What is the right approach?" rows={2} {...field} data-testid="input-correct-concept" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="isRepeated"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-3">
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} data-testid="toggle-is-repeated" />
                    </FormControl>
                    <FormLabel className="!mt-0">Mark as repeated mistake</FormLabel>
                  </FormItem>
                )}
              />
              <div className="flex gap-2 pt-1">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setModalOpen(false)}>Cancel</Button>
                <Button type="submit" className="flex-1" data-testid="btn-save-mistake">
                  {editMistake ? "Save Changes" : "Record Mistake"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
