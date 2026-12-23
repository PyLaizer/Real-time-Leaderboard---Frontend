import { apiClient } from "@/lib/api-client";
import type { PaginatedScoreHistoryDto, ScoreHistoryQueryDto } from "@/types/api";

export const scoresApi = {
  getMyHistory(query: ScoreHistoryQueryDto = {}): Promise<PaginatedScoreHistoryDto> {
    return apiClient.get<PaginatedScoreHistoryDto>("/scores/me", {
      query: {
        topic: query.topic,
        page: query.page,
        limit: query.limit,
      },
    });
  },
};
