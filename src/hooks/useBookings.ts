import { useState, useCallback, useEffect } from "react";

export interface LiveBooking {
  id: string;
  guestName: string;
  phone: string;
  roomId: string;
  roomName: string;
  checkInDate: string;
  checkInTime: string;
  status: "active" | "checked-out";
  createdAt: string;
}

const STORAGE_KEY = "staysync-live-bookings";

function load(): LiveBooking[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

export function useBookings() {
  const [bookings, setBookings] = useState<LiveBooking[]>(load);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  }, [bookings]);

  const addBooking = useCallback((b: Omit<LiveBooking, "id" | "status" | "createdAt">) => {
    setBookings(prev => [...prev, {
      ...b,
      id: `bk${Date.now()}`,
      status: "active",
      createdAt: new Date().toISOString(),
    }]);
  }, []);

  const checkout = useCallback((id: string) => {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status: "checked-out" } : b));
  }, []);

  const deleteBooking = useCallback((id: string) => {
    setBookings(prev => prev.filter(b => b.id !== id));
  }, []);

  return { bookings, addBooking, checkout, deleteBooking };
}
