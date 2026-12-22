import type { AuthTokensResponseDto, AuthUser } from "@/types/api";

const REFRESH_TOKEN_STORAGE_KEY = "leaderboard_refresh_token";

export interface AuthSnapshot {
  accessToken: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
}

type AuthListener = () => void;

let accessToken: string | null = null;
let currentUser: AuthUser | null = null;
let sessionVersion = 0;
const listeners = new Set<AuthListener>();

const SERVER_SNAPSHOT: AuthSnapshot = Object.freeze({
  accessToken: null,
  user: null,
  isAuthenticated: false,
});

let cachedSnapshot: AuthSnapshot = SERVER_SNAPSHOT;

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function emitChange(): void {
  cachedSnapshot = {
    accessToken,
    user: currentUser,
    isAuthenticated: Boolean(accessToken && currentUser),
  };
  listeners.forEach((listener) => listener());
}

export const authStore = {
  getAccessToken(): string | null {
    return accessToken;
  },

  getCurrentUser(): AuthUser | null {
    return currentUser;
  },

  getRefreshToken(): string | null {
    if (!isBrowser()) {
      return null;
    }
    try {
      return window.localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  },

  getSessionVersion(): number {
    return sessionVersion;
  },

  setSession(tokens: AuthTokensResponseDto): void {
    sessionVersion += 1;
    accessToken = tokens.accessToken;
    currentUser = tokens.user;

    if (isBrowser()) {
      try {
        window.localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, tokens.refreshToken);
      } catch {
        // Ignore storage quota/private-mode errors; in-memory access token still works.
      }
    }

    emitChange();
  },

  setUser(user: AuthUser): void {
    currentUser = user;
    emitChange();
  },

  clearSession(): void {
    const hadSession = accessToken !== null || currentUser !== null;
    sessionVersion += 1;
    accessToken = null;
    currentUser = null;

    if (isBrowser()) {
      try {
        window.localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
      } catch {
        // Ignore storage errors on clear.
      }
    }

    if (hadSession) {
      emitChange();
    }
  },

  subscribe(listener: AuthListener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  getSnapshot(): AuthSnapshot {
    return cachedSnapshot;
  },

  getServerSnapshot(): AuthSnapshot {
    return SERVER_SNAPSHOT;
  },
};
