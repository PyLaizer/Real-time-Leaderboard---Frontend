"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { silentRefreshSession } from "@/lib/api-client";
import { authApi } from "@/lib/api/auth";
import { authStore } from "@/lib/auth-store";
import type { AuthTokensResponseDto, AuthUser, LoginDto, RegisterDto } from "@/types/api";

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  isLoggingOut: boolean;
  login: (payload: LoginDto) => Promise<AuthTokensResponseDto>;
  register: (payload: RegisterDto) => Promise<AuthTokensResponseDto>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  updateLocalUser: (user: AuthUser) => void;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const snapshot = React.useSyncExternalStore(
    authStore.subscribe,
    authStore.getSnapshot,
    authStore.getServerSnapshot,
  );
  const [isInitializing, setIsInitializing] = React.useState(true);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const prevUserIdRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    let active = true;
    void silentRefreshSession().finally(() => {
      if (active) {
        setIsInitializing(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Clear user-scoped caches whenever auth drops (e.g., silent 401 expiry) or user identity switches.
  React.useEffect(() => {
    const currentUserId = snapshot.isAuthenticated ? (snapshot.user?.id ?? null) : null;
    if (prevUserIdRef.current !== currentUserId) {
      if (prevUserIdRef.current !== null) {
        queryClient.removeQueries({ queryKey: ["me"] });
      }
      prevUserIdRef.current = currentUserId;
    }
  }, [snapshot.isAuthenticated, snapshot.user?.id, queryClient]);

  const login = React.useCallback(
    async (payload: LoginDto) => {
      const tokens = await authApi.login(payload);
      queryClient.removeQueries({ queryKey: ["me"] });
      authStore.setSession(tokens);
      return tokens;
    },
    [queryClient],
  );

  const register = React.useCallback(
    async (payload: RegisterDto) => {
      const tokens = await authApi.register(payload);
      queryClient.removeQueries({ queryKey: ["me"] });
      authStore.setSession(tokens);
      return tokens;
    },
    [queryClient],
  );

  const logout = React.useCallback(async () => {
    setIsLoggingOut(true);
    const refreshToken = authStore.getRefreshToken();
    try {
      if (refreshToken) {
        await authApi.logout({ refreshToken });
      }
    } catch {
      // Always clear client session even if the server token was already revoked/expired.
    } finally {
      authStore.clearSession();
      queryClient.removeQueries({ queryKey: ["me"] });
      setIsLoggingOut(false);
    }
  }, [queryClient]);

  const logoutAll = React.useCallback(async () => {
    setIsLoggingOut(true);
    try {
      await authApi.logoutAll();
    } finally {
      authStore.clearSession();
      queryClient.removeQueries({ queryKey: ["me"] });
      setIsLoggingOut(false);
    }
  }, [queryClient]);

  const updateLocalUser = React.useCallback((user: AuthUser) => {
    authStore.setUser(user);
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user: snapshot.user,
      isAuthenticated: snapshot.isAuthenticated,
      isInitializing,
      isLoggingOut,
      login,
      register,
      logout,
      logoutAll,
      updateLocalUser,
    }),
    [
      snapshot.user,
      snapshot.isAuthenticated,
      isInitializing,
      isLoggingOut,
      login,
      register,
      logout,
      logoutAll,
      updateLocalUser,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
