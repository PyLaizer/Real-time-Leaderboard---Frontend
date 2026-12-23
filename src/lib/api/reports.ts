import { apiClient } from "@/lib/api-client";
import type { PlayerStatsResponseDto } from "@/types/api";

export const reportsApi = {
  getUserStats(username: string): Promise<PlayerStatsResponseDto> {
    return apiClient.get<PlayerStatsResponseDto>(
      `/reports/users/${encodeURIComponent(username.trim())}/stats`,
      { auth: false },
    );
  },

  getMyStats(): Promise<PlayerStatsResponseDto> {
    return apiClient.get<PlayerStatsResponseDto>("/reports/me/stats");
  },
};
