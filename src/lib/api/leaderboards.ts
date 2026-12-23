import { apiClient } from "@/lib/api-client";
import type { UserRankQueryDto, UserRankResponseDto } from "@/types/api";

export const leaderboardsApi = {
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
