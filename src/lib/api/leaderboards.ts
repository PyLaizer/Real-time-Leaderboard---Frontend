import { apiClient } from "@/lib/api-client";
import type {
  MyRankQueryDto,
  MyRankResponseDto,
  UserRankQueryDto,
  UserRankResponseDto,
} from "@/types/api";

export const leaderboardsApi = {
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
