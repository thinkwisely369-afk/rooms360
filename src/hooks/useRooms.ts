import { useState, useCallback, useEffect } from "react";
import { initialRooms, type Room } from "@/lib/data";

const STORAGE_KEY = "staysync-rooms";

function loadRooms(): Room[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return initialRooms;
}

export function useRooms() {
  const [rooms, setRooms] = useState<Room[]>(loadRooms);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rooms));
  }, [rooms]);

  const addRoom = useCallback((name: string, hasAc: boolean = false) => {
    if (!name.trim()) return;
    setRooms((prev) => [
      ...prev,
      { id: `r${Date.now()}`, name: name.trim(), status: "available", hasAc },
    ]);
  }, []);

  const removeRoom = useCallback((id: string) => {
    setRooms((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const toggleRoom = useCallback((id: string) => {
    setRooms((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: r.status === "available" ? "occupied" : "available" }
          : r
      )
    );
  }, []);

  const setRoomStatus = useCallback((id: string, status: "available" | "occupied") => {
    setRooms((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  }, []);

  const toggleAc = useCallback((id: string) => {
    setRooms((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, hasAc: !r.hasAc }
          : r
      )
    );
  }, []);

  const renameRoom = useCallback((id: string, name: string) => {
    setRooms((prev) => prev.map((r) => (r.id === id ? { ...r, name } : r)));
  }, []);

  return { rooms, addRoom, removeRoom, toggleRoom, setRoomStatus, toggleAc, renameRoom };
}
