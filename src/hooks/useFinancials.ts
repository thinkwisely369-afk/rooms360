import { useState, useCallback, useEffect } from "react";

export interface FinancialEntry {
  id: string;
  date: string;
  description: string;
  category: string;
  amount: number;
  type: "income" | "expense";
}

const STORAGE_KEY = "staysync-financials";

function load(): FinancialEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

export function useFinancials() {
  const [entries, setEntries] = useState<FinancialEntry[]>(load);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries]);

  const addEntry = useCallback((entry: Omit<FinancialEntry, "id">) => {
    setEntries(prev => [
      { ...entry, id: `fin${Date.now()}` },
      ...prev,
    ]);
  }, []);

  const removeEntry = useCallback((id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id));
  }, []);

  return { entries, addEntry, removeEntry };
}
