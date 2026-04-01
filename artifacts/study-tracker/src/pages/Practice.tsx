import { useState } from "react";
import { usePractice, useStreak } from "@/hooks/useStudyData";
import { getPracticeCompletionToday } from "@/lib/utils-study";
import { useToast } from "@/hooks/use-toast";
import { Plus, Flame, CheckCircle, Circle, Edit, Trash2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface PracticeFormState {
  name: string;
  target: string;
}

export default function Practice() {
  const { items, addItem, toggleItem, updateItem, deleteItem } = usePractice();
  const { streak, incrementStreak } = useStreak();
  const { toast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<PracticeFormState>({ name: "", target: "" });

  const { completed, total } = getPracticeCompletionToday(items);
  const allDone = total > 0 && completed === total;

  function openAdd() {
    setEditId(null);
    setForm({ name: "", target: "" });
    setModalOpen(true);
  }

  function openEdit(id: string, name: string, target: string) {
    setEditId(id);
    setForm({ name, target });
    setModalOpen(true);
  }

  function handleSave() {
    if (!form.name.trim()) return;
    if (editId) {
      updateItem(editId, { name: form.name.trim(), target: form.target.trim() });
      toast({ title: "Practice item updated" });
    } else {
      addItem(form.name.trim(), form.target.trim() || "—");
      toast({ title: "Practice item added" });
    }
    setModalOpen(false);
  }

  function handleToggle(id: string) {
    const updated = toggleItem(id);
    const todayItems = updated.filter((i) => i.date === new Date().toISOString().split("T")[0]);
    const allComplete = todayItems.length > 0 && todayItems.every((i) => i.completed);
    if (allComplete) {
      const newStreak = incrementStreak();
      toast({
        title: `${newStreak.currentStreak}-day streak!`,
        description: "All practice items completed today!",
      });
    }
  }

  function handleDelete(id: string) {
    deleteItem(id);
    toast({ title: "Item removed" });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Daily Practice</h2>
          <p className="text-sm text-muted-foreground mt-0.5">No-miss zone — stay consistent</p>
        </div>
        <div className="flex items-center gap-2">
          <Flame size={20} className="text-amber-500" />
          <span className="font-bold text-foreground">{streak.currentStreak}-day streak</span>
        </div>
      </div>

      <div className="bg-card border border-card-border rounded-lg p-4 flex items-center gap-4">
        <div className="flex-1">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-medium text-foreground">Today&apos;s Progress</span>
            <span className={cn("font-bold", allDone ? "text-green-500" : "text-primary")}>
              {completed}/{total}
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-3">
            <div
              className={cn("h-3 rounded-full transition-all duration-500", allDone ? "bg-green-500" : "bg-primary")}
              style={{ width: total > 0 ? `${(completed / total) * 100}%` : "0%" }}
              data-testid="progress-practice"
            />
          </div>
        </div>
        {allDone && (
          <div className="flex items-center gap-1 text-green-600 dark:text-green-400 font-semibold text-sm">
            <CheckCircle size={18} />
            Done!
          </div>
        )}
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p className="text-sm">No practice items yet. Add your first item!</p>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className={cn(
                "bg-card border rounded-lg p-4 flex items-center gap-3 transition-all",
                item.completed ? "border-green-200 dark:border-green-900/30 opacity-75" : "border-card-border"
              )}
              data-testid={`card-practice-${item.id}`}
            >
              <button
                onClick={() => handleToggle(item.id)}
                className={cn(
                  "shrink-0 transition-colors",
                  item.completed ? "text-green-500" : "text-muted-foreground hover:text-primary"
                )}
                data-testid={`btn-toggle-practice-${item.id}`}
              >
                {item.completed ? <CheckCircle size={22} /> : <Circle size={22} />}
              </button>
              <div className="flex-1 min-w-0">
                <p className={cn("text-sm font-medium", item.completed && "line-through text-muted-foreground")}>
                  {item.name}
                </p>
                {item.target && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                    <Clock size={11} />
                    {item.target}
                  </p>
                )}
              </div>
              <div className="flex gap-1 shrink-0">
                <button
                  onClick={() => openEdit(item.id, item.name, item.target)}
                  className="p-1.5 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                  data-testid={`btn-edit-practice-${item.id}`}
                >
                  <Edit size={14} />
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                  data-testid={`btn-delete-practice-${item.id}`}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <button
        onClick={openAdd}
        className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg hover:bg-primary/90 flex items-center justify-center transition-all hover:scale-105"
        data-testid="btn-fab-add-practice"
      >
        <Plus size={24} />
      </button>

      <Dialog open={modalOpen} onOpenChange={(v) => !v && setModalOpen(false)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{editId ? "Edit Practice Item" : "Add Practice Item"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <label className="text-sm font-medium text-foreground">Item Name</label>
              <Input
                className="mt-1"
                placeholder="e.g. Quant Practice Set"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                data-testid="input-practice-name"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Target Duration</label>
              <Input
                className="mt-1"
                placeholder="e.g. 20 min"
                value={form.target}
                onChange={(e) => setForm((f) => ({ ...f, target: e.target.value }))}
                data-testid="input-practice-target"
              />
            </div>
            <div className="flex gap-2 pt-1">
              <Button variant="outline" className="flex-1" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button className="flex-1" onClick={handleSave} data-testid="btn-save-practice">
                {editId ? "Save" : "Add"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
