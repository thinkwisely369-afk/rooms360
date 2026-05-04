import { useState, useCallback, useEffect } from "react";

export interface Table {
  id: string;
  name: string;
  status: "available" | "occupied";
}

const STORAGE_KEY = "staysync-tables";

function loadTables(): Table[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

export function useTables() {
  const [tables, setTables] = useState<Table[]>(loadTables);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tables));
  }, [tables]);

  const addTable = useCallback((name: string) => {
    if (!name.trim()) return;
    setTables(prev => [...prev, { id: `t${Date.now()}`, name: name.trim(), status: "available" }]);
  }, []);

  const removeTable = useCallback((id: string) => {
    setTables(prev => prev.filter(t => t.id !== id));
  }, []);

  const toggleTable = useCallback((id: string) => {
    setTables(prev =>
      prev.map(t => t.id === id ? { ...t, status: t.status === "available" ? "occupied" : "available" } : t)
    );
  }, []);

  const renameTable = useCallback((id: string, name: string) => {
    setTables(prev => prev.map(t => t.id === id ? { ...t, name } : t));
  }, []);

  return { tables, addTable, removeTable, toggleTable, renameTable };
}
