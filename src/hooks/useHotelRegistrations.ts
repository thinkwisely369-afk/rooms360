import { useCallback, useEffect, useState } from "react";
import type { HotelRegistration } from "@/lib/data";

const STORAGE_KEY = "staysync.hotelRegistrations";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIGITS = "0123456789";

const randomFrom = (chars: string, len: number) =>
  Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join("");

export const generateRegistrationId = (
  hotelName: string,
  existing: Set<string>,
): string => {
  const cleaned = hotelName.replace(/[^A-Za-z]/g, "").toUpperCase();
  for (let attempt = 0; attempt < 50; attempt++) {
    const letters =
      cleaned.length >= 3 && attempt < 10
        ? cleaned.slice(0, 3)
        : randomFrom(LETTERS, 3);
    const digits = randomFrom(DIGITS, 2);
    const id = `${letters}${digits}`;
    if (!existing.has(id)) return id;
  }
  // fallback
  return `${randomFrom(LETTERS, 3)}${randomFrom(DIGITS, 2)}`;
};

export const useHotelRegistrations = (seedIds: string[] = []) => {
  const [registrations, setRegistrations] = useState<HotelRegistration[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setRegistrations(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  const persist = (next: HotelRegistration[]) => {
    setRegistrations(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const register = useCallback(
    (data: Omit<HotelRegistration, "registrationId" | "createdAt">) => {
      const taken = new Set<string>([
        ...seedIds,
        ...registrations.map((r) => r.registrationId),
      ]);
      const registrationId = generateRegistrationId(data.hotelName, taken);
      const entry: HotelRegistration = {
        ...data,
        registrationId,
        createdAt: new Date().toISOString(),
      };
      persist([entry, ...registrations]);
      return entry;
    },
    [registrations, seedIds],
  );

  const findById = useCallback(
    (id: string) =>
      registrations.find(
        (r) => r.registrationId.toLowerCase() === id.trim().toLowerCase(),
      ),
    [registrations],
  );

  return { registrations, register, findById };
};
