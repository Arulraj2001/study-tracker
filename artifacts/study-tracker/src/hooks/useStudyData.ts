import { useState, useCallback } from "react";
import {
  Topic, PracticeItem, StreakData, Mistake,
  getTopics, saveTopics, getPracticeItems, savePracticeItems,
  getStreakData, saveStreakData, getMistakes, saveMistakes,
  generateId, todayStr, seedInitialData,
} from "@/lib/storage";
import { syncPracticeItemsToToday, computeStreak } from "@/lib/utils-study";

seedInitialData();

export function useTopics() {
  const [topics, setTopics] = useState<Topic[]>(() => getTopics());

  const refresh = useCallback(() => setTopics(getTopics()), []);

  const addTopic = useCallback((data: Omit<Topic, "id" | "createdDate" | "revisionCount" | "revisionDates" | "lastRevised">) => {
    const topic: Topic = {
      ...data,
      id: generateId(),
      createdDate: todayStr(),
      revisionCount: 0,
      revisionDates: [],
      lastRevised: null,
    };
    const updated = [...getTopics(), topic];
    saveTopics(updated);
    setTopics(updated);
    return topic;
  }, []);

  const updateTopic = useCallback((id: string, changes: Partial<Topic>) => {
    const updated = getTopics().map((t) => t.id === id ? { ...t, ...changes } : t);
    saveTopics(updated);
    setTopics(updated);
  }, []);

  const deleteTopic = useCallback((id: string) => {
    const updated = getTopics().filter((t) => t.id !== id);
    saveTopics(updated);
    setTopics(updated);
  }, []);

  const reviseTopic = useCallback((id: string) => {
    const today = todayStr();
    const updated = getTopics().map((t) =>
      t.id === id
        ? { ...t, revisionCount: t.revisionCount + 1, revisionDates: [...t.revisionDates, today], lastRevised: today }
        : t
    );
    saveTopics(updated);
    setTopics(updated);
  }, []);

  return { topics, addTopic, updateTopic, deleteTopic, reviseTopic, refresh };
}

export function usePractice() {
  const [items, setItems] = useState<PracticeItem[]>(() => {
    const stored = getPracticeItems();
    const synced = syncPracticeItemsToToday(stored);
    savePracticeItems(synced);
    return synced;
  });

  const addItem = useCallback((name: string, target: string) => {
    const item: PracticeItem = { id: generateId(), name, target, completed: false, date: todayStr() };
    const updated = [...getPracticeItems(), item];
    savePracticeItems(updated);
    setItems(updated);
  }, []);

  const toggleItem = useCallback((id: string) => {
    const updated = getPracticeItems().map((i) =>
      i.id === id ? { ...i, completed: !i.completed } : i
    );
    savePracticeItems(updated);
    setItems(updated);
    return updated;
  }, []);

  const updateItem = useCallback((id: string, changes: Partial<PracticeItem>) => {
    const updated = getPracticeItems().map((i) => i.id === id ? { ...i, ...changes } : i);
    savePracticeItems(updated);
    setItems(updated);
  }, []);

  const deleteItem = useCallback((id: string) => {
    const updated = getPracticeItems().filter((i) => i.id !== id);
    savePracticeItems(updated);
    setItems(updated);
  }, []);

  return { items, addItem, toggleItem, updateItem, deleteItem };
}

export function useStreak() {
  const [streak, setStreak] = useState<StreakData>(() => getStreakData());

  const incrementStreak = useCallback(() => {
    const current = getStreakData();
    const updated = computeStreak(current);
    saveStreakData(updated);
    setStreak(updated);
    return updated;
  }, []);

  const refreshStreak = useCallback(() => {
    setStreak(getStreakData());
  }, []);

  return { streak, incrementStreak, refreshStreak };
}

export function useMistakes() {
  const [mistakes, setMistakes] = useState<Mistake[]>(() => getMistakes());

  const addMistake = useCallback((data: Omit<Mistake, "id" | "date">) => {
    const mistake: Mistake = { ...data, id: generateId(), date: todayStr() };
    const updated = [...getMistakes(), mistake];
    saveMistakes(updated);
    setMistakes(updated);
  }, []);

  const updateMistake = useCallback((id: string, changes: Partial<Mistake>) => {
    const updated = getMistakes().map((m) => m.id === id ? { ...m, ...changes } : m);
    saveMistakes(updated);
    setMistakes(updated);
  }, []);

  const deleteMistake = useCallback((id: string) => {
    const updated = getMistakes().filter((m) => m.id !== id);
    saveMistakes(updated);
    setMistakes(updated);
  }, []);

  return { mistakes, addMistake, updateMistake, deleteMistake };
}
