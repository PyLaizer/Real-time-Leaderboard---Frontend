import { apiClient } from "@/lib/api-client";
import type {
  LeaderboardPageResponseDto,
  LeaderboardQueryDto,
  MyRankQueryDto,
  MyRankResponseDto,
  UserRankQueryDto,
  UserRankResponseDto,
} from "@/types/api";

export const leaderboardsApi = {
  getGlobal(query: LeaderboardQueryDto = {}): Promise<LeaderboardPageResponseDto> {
    return apiClient.get<LeaderboardPageResponseDto>("/leaderboards/global", {
      auth: false,
      query: {
        period: query.period,
        date: query.date,
        page: query.page,
        limit: query.limit,
      },
    });
  },

  getByTopic(slug: string, query: LeaderboardQueryDto = {}): Promise<LeaderboardPageResponseDto> {
    return apiClient.get<LeaderboardPageResponseDto>(
      `/leaderboards/topics/${encodeURIComponent(slug.trim())}`,
      {
        auth: false,
        query: {
          period: query.period,
          date: query.date,
          page: query.page,
          limit: query.limit,
        },
      },
    );
  },

  getMyRank(query: MyRankQueryDto = {}): Promise<MyRankResponseDto> {
    return apiClient.get<MyRankResponseDto>("/leaderboards/me", {
      query: {
        period: query.period,
        date: query.date,
        topic: query.topic,
        radius: query.radius,
      },
    });
  },

  getUserRank(username: string, query: UserRankQueryDto = {}): Promise<UserRankResponseDto> {
    return apiClient.get<UserRankResponseDto>(
      `/leaderboards/users/${encodeURIComponent(username.trim())}`,
      {
        auth: false,
        query: {
          period: query.period,
          date: query.date,
          topic: query.topic,
        },
      },
    );
  },
};
