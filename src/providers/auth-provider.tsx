import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '@/modules/auth.service';
import { clearAuthToken, setAuthToken } from '@/lib/auth-token';
import type { User } from '@/types/user';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: User, token: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function extractUser(response: unknown): User | null {
  if (!response || typeof response !== 'object') return null;
  const r = response as Record<string, unknown>;
  if (r.user && typeof r.user === 'object') return r.user as User;
  if (r.data && typeof r.data === 'object') return r.data as User;
  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const response = await authService.getMe();
      const fetched = extractUser(response);
      if (fetched) setUser(fetched);
    } catch {
      setUser(null);
      await clearAuthToken();
    }
  }, []);

  useEffect(() => {
    refreshUser().finally(() => setIsLoading(false));
  }, [refreshUser]);

  const login = async (userData: User, token: string) => {
    await setAuthToken(token);
    setUser(userData);
  };

  const logout = async () => {
    try {
      await authService.signOut();
    } finally {
      setUser(null);
      await clearAuthToken();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
