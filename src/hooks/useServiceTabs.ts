import { useState, useCallback, useEffect } from "react";

export interface TabItem {
  id: string;
  description: string;
  qty: number;
  unitPrice: number;
  category: "meal" | "other";
}

const STORAGE_KEY = "staysync-service-tabs";

function load(): Record<string, TabItem[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {};
}

export function useServiceTabs() {
  const [tabs, setTabs] = useState<Record<string, TabItem[]>>(load);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tabs));
  }, [tabs]);

  const getItems = useCallback((targetId: string): TabItem[] => {
    return tabs[targetId] || [];
  }, [tabs]);

  const addItem = useCallback((targetId: string, item: Omit<TabItem, "id">) => {
    setTabs(prev => ({
      ...prev,
      [targetId]: [...(prev[targetId] || []), { ...item, id: `tab${Date.now()}` }],
    }));
  }, []);

  const removeItem = useCallback((targetId: string, itemId: string) => {
    setTabs(prev => ({
      ...prev,
      [targetId]: (prev[targetId] || []).filter(i => i.id !== itemId),
    }));
  }, []);

  const clearTab = useCallback((targetId: string) => {
    setTabs(prev => {
      const next = { ...prev };
      delete next[targetId];
      return next;
    });
  }, []);

  return { tabs, getItems, addItem, removeItem, clearTab };
}
