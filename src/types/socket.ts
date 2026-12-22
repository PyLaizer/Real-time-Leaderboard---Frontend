import type { LeaderboardEntryDto, LeaderboardPeriod, LeaderboardScope } from "./api";

export type SocketConnectionStatus = "idle" | "connecting" | "connected" | "disconnected" | "error";

export interface SubscribeLeaderboardDto {
  scope: LeaderboardScope;
  period?: LeaderboardPeriod;
  topicSlug?: string;
}

export interface SubscriptionAck {
  status: "subscribed" | "unsubscribed" | "error";
  room?: string;
  message?: string;
}

export interface LeaderboardUpdateTrigger {
  userId: string;
  username: string;
  displayName: string;
  quizSlug: string;
  scoreDelta: number;
  newScore: number | null;
  previousRank: number | null;
  newRank: number | null;
}

export interface LeaderboardUpdatedPayload {
  scope: LeaderboardScope;
  topicSlug: string | null;
  period: LeaderboardPeriod;
  updatedAt: string;
  trigger: LeaderboardUpdateTrigger;
  totalPlayers: number;
  entries: LeaderboardEntryDto[];
}

export interface RankChangedPayload {
  scope: LeaderboardScope;
  topicSlug: string | null;
  period: LeaderboardPeriod;
  previousRank: number | null;
  newRank: number;
  score: number;
  scoreDelta: number;
  rankDelta: number | null;
  updatedAt: string;
}

export interface ClientToServerEvents {
  "subscribe.leaderboard": (
    payload: SubscribeLeaderboardDto,
    ack?: (response: SubscriptionAck) => void,
  ) => void;
  "unsubscribe.leaderboard": (
    payload: SubscribeLeaderboardDto,
    ack?: (response: SubscriptionAck) => void,
  ) => void;
}

export interface ServerToClientEvents {
  "leaderboard.updated": (payload: LeaderboardUpdatedPayload) => void;
  "rank.changed": (payload: RankChangedPayload) => void;
}
