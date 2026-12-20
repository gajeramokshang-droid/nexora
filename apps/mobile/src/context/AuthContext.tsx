import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AuthSessionResponse, MemberPublicDTO, Role } from '@nexora/shared';
import { apiRequest, clearTokens, getStoredTokens, storeTokens } from '../services/api';

export interface AuthUser {
  id: string;
  phone: string;
  email: string | null;
  role: Role;
  isVerified: boolean;
  hasProfile: boolean;
  profile: MemberPublicDTO | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  isBootstrapping: boolean;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  quickActionOpen: boolean;
  quickActionInitialMode: string;
  setQuickActionOpen: (open: boolean, initialMode?: string) => void;
  setSession: (session: AuthSessionResponse) => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [quickActionOpen, setQuickActionOpenState] = useState(false);
  const [quickActionInitialMode, setQuickActionInitialMode] = useState<string>('MENU');

  const setQuickActionOpen = useCallback((open: boolean, initialMode?: string) => {
    if (open) setQuickActionInitialMode(initialMode ?? 'MENU');
    setQuickActionOpenState(open);
  }, []);

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const me = await apiRequest<AuthUser>('/auth/me');
      setUser(me);
      return me;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    (async () => {
      const { accessToken } = await getStoredTokens();
      if (accessToken) {
        const me = await refreshUser();
        if (!me) await clearTokens();
      }
      setIsBootstrapping(false);
    })();
  }, [refreshUser]);

  const setSession = useCallback(async (session: AuthSessionResponse) => {
    await storeTokens(session.accessToken, session.refreshToken);
    setUser(session.user);
  }, []);

  const logout = useCallback(async () => {
    await clearTokens();
    setDrawerOpen(false);
    setQuickActionOpenState(false);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isBootstrapping,
        drawerOpen,
        setDrawerOpen,
        quickActionOpen,
        quickActionInitialMode,
        setQuickActionOpen,
        setSession,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
