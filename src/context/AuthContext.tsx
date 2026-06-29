import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { User } from '../types';
import {
  UsersDB,
  SessionDB,
  generateId,
  simpleHash,
  seedDatabaseIfNeeded,
} from '../storage/database';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (data: {
    fullName: string;
    email: string;
    contactNumber: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const bootstrap = useCallback(async () => {
    setLoading(true);
    await seedDatabaseIfNeeded();
    const currentId = await SessionDB.getCurrentUserId();
    if (currentId) {
      const u = await UsersDB.findById(currentId);
      setUser(u ?? null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const login = useCallback(
    async (email: string, password: string) => {
      if (!email.trim() || !password.trim()) {
        return { ok: false, error: 'Email and password are required.' };
      }
      const existing = await UsersDB.findByEmail(email);
      if (!existing) {
        return { ok: false, error: 'No account found with this email.' };
      }
      if (existing.passwordHash !== simpleHash(password)) {
        return { ok: false, error: 'Incorrect password.' };
      }
      await SessionDB.setCurrentUserId(existing.id);
      setUser(existing);
      return { ok: true };
    },
    []
  );

  const register = useCallback(
    async (data: {
      fullName: string;
      email: string;
      contactNumber: string;
      password: string;
    }) => {
      const { fullName, email, contactNumber, password } = data;
      if (!fullName.trim() || !email.trim() || !contactNumber.trim() || !password.trim()) {
        return { ok: false, error: 'All fields are required.' };
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      if (password.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters.' };
      }
      const existing = await UsersDB.findByEmail(email);
      if (existing) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const newUser: User = {
        id: generateId(),
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        contactNumber: contactNumber.trim(),
        role: 'technician',
        passwordHash: simpleHash(password),
        createdAt: new Date().toISOString(),
      };
      await UsersDB.save(newUser);
      await SessionDB.setCurrentUserId(newUser.id);
      setUser(newUser);
      return { ok: true };
    },
    []
  );

  const logout = useCallback(async () => {
    await SessionDB.clear();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!user) return;
    const fresh = await UsersDB.findById(user.id);
    setUser(fresh ?? null);
  }, [user]);

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
