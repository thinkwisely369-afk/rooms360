import React, { createContext, useContext, useState, ReactNode } from 'react';
import api from '@/lib/api';

export type UserRole = 'superadmin' | 'admin' | 'frontdesk';

interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  hotelName: string;
  hotelId: string;
  logoUrl?: string | null;
  calendarEmail?: string | null;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  signup: (data: { name: string; email: string; password: string; hotelName: string; plan: string; logoBlob?: Blob }) => Promise<{ status: 'pending' | 'error'; message?: string }>;
  logout: () => void;
  isAuthenticated: boolean;
  uploadLogo: (blob: Blob) => Promise<string | null>;
  removeLogo: () => Promise<void>;
  updateUser: (partial: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function saveLocal(user: User, token: string) {
  localStorage.setItem('hms_user', JSON.stringify({ user, token }));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('hms_user');
    return stored ? JSON.parse(stored).user : null;
  });

  const login = async (email: string, password: string) => {
    try {
      const { data } = await api.post('/login', { email, password });
      setUser(data.user);
      saveLocal(data.user, data.token);
      return { success: true };
    } catch (err: any) {
      const message = err?.response?.data?.errors?.email?.[0]
        ?? err?.response?.data?.message
        ?? 'Invalid email or password. Please try again.';
      return { success: false, message };
    }
  };

  const signup = async (data: { name: string; email: string; password: string; hotelName: string; plan: string; logoBlob?: Blob }) => {
    try {
      await api.post('/register', {
        name: data.name,
        email: data.email,
        password: data.password,
        hotel_name: data.hotelName,
      });
      return { status: 'pending' as const };
    } catch (err: any) {
      const errors = err?.response?.data?.errors;
      const first = errors ? Object.values(errors).flat()[0] as string : null;
      const message = first ?? err?.response?.data?.message ?? 'Registration failed. Please check your details and try again.';
      return { status: 'error' as const, message };
    }
  };

  const uploadLogo = async (blob: Blob): Promise<string | null> => {
    try {
      const form = new FormData();
      form.append('logo', blob, 'logo.webp');
      const { data } = await api.post('/logo', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const updated = { ...user!, logoUrl: data.logoUrl };
      setUser(updated);
      const stored = localStorage.getItem('hms_user');
      if (stored) {
        const parsed = JSON.parse(stored);
        saveLocal(updated, parsed.token);
      }
      return data.logoUrl as string;
    } catch {
      return null;
    }
  };

  const removeLogo = async () => {
    try {
      await api.delete('/logo');
    } catch { /* non-fatal */ }
    const updated = { ...user!, logoUrl: null };
    setUser(updated);
    const stored = localStorage.getItem('hms_user');
    if (stored) {
      const parsed = JSON.parse(stored);
      saveLocal(updated, parsed.token);
    }
  };

  const updateUser = (partial: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...partial };
    setUser(updated);
    const stored = localStorage.getItem('hms_user');
    if (stored) {
      const parsed = JSON.parse(stored);
      saveLocal(updated, parsed.token);
    }
  };

  const logout = async () => {
    try {
      await api.post('/logout');
    } catch { /* non-fatal */ }
    setUser(null);
    localStorage.removeItem('hms_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, isAuthenticated: !!user, uploadLogo, removeLogo, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
