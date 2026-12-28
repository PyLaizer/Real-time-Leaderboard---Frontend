import { apiClient } from "@/lib/api-client";
import type {
  DateRangeQueryDto,
  PlayerStatsResponseDto,
  TopPlayersReportQueryDto,
  TopPlayersReportResponseDto,
  TopicsSummaryReportResponseDto,
} from "@/types/api";

export const reportsApi = {
  getTopPlayers(
    query: Omit<TopPlayersReportQueryDto, "format"> = {},
  ): Promise<TopPlayersReportResponseDto> {
    return apiClient.get<TopPlayersReportResponseDto>("/reports/top-players", {
      auth: false,
      query: {
        from: query.from,
        to: query.to,
        topic: query.topic,
        limit: query.limit,
        format: "json",
      },
    });
  },

  getTopPlayersCsv(query: Omit<TopPlayersReportQueryDto, "format"> = {}): Promise<string> {
    return apiClient.get<string>("/reports/top-players", {
      auth: false,
      responseType: "text",
      query: {
        from: query.from,
        to: query.to,
        topic: query.topic,
        limit: query.limit,
        format: "csv",
      },
    });
  },

  getTopicsSummary(query: DateRangeQueryDto = {}): Promise<TopicsSummaryReportResponseDto> {
    return apiClient.get<TopicsSummaryReportResponseDto>("/reports/topics/summary", {
      auth: false,
      query: {
        from: query.from,
        to: query.to,
      },
    });
  },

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
