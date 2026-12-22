"use client";

import * as React from "react";
import { io, type Socket } from "socket.io-client";
import { authStore } from "@/lib/auth-store";
import { env } from "@/lib/env";
import type {
  ClientToServerEvents,
  LeaderboardUpdatedPayload,
  RankChangedPayload,
  ServerToClientEvents,
  SocketConnectionStatus,
  SubscribeLeaderboardDto,
} from "@/types/socket";

type LeaderboardSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

interface TrackedSubscription {
  dto: SubscribeLeaderboardDto;
  count: number;
}

export interface SocketContextValue {
  status: SocketConnectionStatus;
  isConnected: boolean;
  subscribeLeaderboard: (dto: SubscribeLeaderboardDto) => () => void;
  onLeaderboardUpdated: (handler: (payload: LeaderboardUpdatedPayload) => void) => () => void;
  onRankChanged: (handler: (payload: RankChangedPayload) => void) => () => void;
}

const SocketContext = React.createContext<SocketContextValue | null>(null);

function normalizeSubscription(dto: SubscribeLeaderboardDto): SubscribeLeaderboardDto | null {
  const period = dto.period ?? "all_time";
  if (dto.scope === "topic") {
    const slug = dto.topicSlug?.trim();
    if (!slug) {
      return null;
    }
    return { scope: "topic", period, topicSlug: slug };
  }
  return { scope: "global", period };
}

function getRoomKey(normalized: SubscribeLeaderboardDto): string {
  if (normalized.scope === "topic") {
    return `topic:${normalized.topicSlug ?? ""}:${normalized.period ?? "all_time"}`;
  }
  return `global:${normalized.period ?? "all_time"}`;
}

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const authSnapshot = React.useSyncExternalStore(
    authStore.subscribe,
    authStore.getSnapshot,
    authStore.getServerSnapshot,
  );

  const [status, setStatus] = React.useState<SocketConnectionStatus>("connecting");

  const socketRef = React.useRef<LeaderboardSocket | null>(null);
  const lastAuthTokenRef = React.useRef<string | null | undefined>(undefined);
  const subscriptionsRef = React.useRef<Map<string, TrackedSubscription>>(new Map());
  const leaderboardListenersRef = React.useRef<Set<(payload: LeaderboardUpdatedPayload) => void>>(
    new Set(),
  );
  const rankListenersRef = React.useRef<Set<(payload: RankChangedPayload) => void>>(new Set());

  React.useEffect(() => {
    const initialToken = authStore.getAccessToken();
    lastAuthTokenRef.current = initialToken;

    const socket: LeaderboardSocket = io(`${env.wsUrl}/leaderboard`, {
      transports: ["websocket", "polling"],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10_000,
      auth: initialToken ? { token: initialToken } : {},
    });

    socketRef.current = socket;

    const handleConnect = () => {
      setStatus("connected");
      subscriptionsRef.current.forEach(({ dto }) => {
        socket.emit("subscribe.leaderboard", dto);
      });
    };

    const handleDisconnect = () => {
      setStatus("disconnected");
    };

    const handleConnectError = () => {
      setStatus("error");
    };

    const handleReconnectAttempt = () => {
      setStatus("connecting");
    };

    const handleLeaderboardUpdated = (payload: LeaderboardUpdatedPayload) => {
      leaderboardListenersRef.current.forEach((listener) => listener(payload));
    };

    const handleRankChanged = (payload: RankChangedPayload) => {
      rankListenersRef.current.forEach((listener) => listener(payload));
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.io.on("reconnect_attempt", handleReconnectAttempt);
    socket.on("leaderboard.updated", handleLeaderboardUpdated);
    socket.on("rank.changed", handleRankChanged);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.io.off("reconnect_attempt", handleReconnectAttempt);
      socket.off("leaderboard.updated", handleLeaderboardUpdated);
      socket.off("rank.changed", handleRankChanged);
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  // Re-authenticate socket on login, token refresh, or logout so server user:<userId> room stays in sync.
  React.useEffect(() => {
    const socket = socketRef.current;
    if (!socket) {
      return;
    }

    if (lastAuthTokenRef.current === authSnapshot.accessToken) {
      return;
    }
    lastAuthTokenRef.current = authSnapshot.accessToken;

    socket.auth = authSnapshot.accessToken ? { token: authSnapshot.accessToken } : {};
    setStatus("connecting");
    socket.disconnect();
    socket.connect();
  }, [authSnapshot.accessToken]);

  const subscribeLeaderboard = React.useCallback((dto: SubscribeLeaderboardDto) => {
    const normalized = normalizeSubscription(dto);
    if (!normalized) {
      return () => {};
    }

    const key = getRoomKey(normalized);
    const existing = subscriptionsRef.current.get(key);

    if (existing) {
      existing.count += 1;
    } else {
      subscriptionsRef.current.set(key, { dto: normalized, count: 1 });
      const socket = socketRef.current;
      if (socket?.connected) {
        socket.emit("subscribe.leaderboard", normalized);
      }
    }

    let released = false;
    return () => {
      if (released) {
        return;
      }
      released = true;

      const current = subscriptionsRef.current.get(key);
      if (!current) {
        return;
      }

      if (current.count > 1) {
        current.count -= 1;
        return;
      }

      subscriptionsRef.current.delete(key);
      const socket = socketRef.current;
      if (socket?.connected) {
        socket.emit("unsubscribe.leaderboard", current.dto);
      }
    };
  }, []);

  const onLeaderboardUpdated = React.useCallback(
    (handler: (payload: LeaderboardUpdatedPayload) => void) => {
      leaderboardListenersRef.current.add(handler);
      return () => {
        leaderboardListenersRef.current.delete(handler);
      };
    },
    [],
  );

  const onRankChanged = React.useCallback((handler: (payload: RankChangedPayload) => void) => {
    rankListenersRef.current.add(handler);
    return () => {
      rankListenersRef.current.delete(handler);
    };
  }, []);

  const value = React.useMemo<SocketContextValue>(
    () => ({
      status,
      isConnected: status === "connected",
      subscribeLeaderboard,
      onLeaderboardUpdated,
      onRankChanged,
    }),
    [status, subscribeLeaderboard, onLeaderboardUpdated, onRankChanged],
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocket(): SocketContextValue {
  const ctx = React.useContext(SocketContext);
  if (!ctx) {
    throw new Error("useSocket must be used within a SocketProvider");
  }
  return ctx;
}
