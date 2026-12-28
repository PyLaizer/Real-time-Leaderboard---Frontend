import { apiClient } from "@/lib/api-client";
import type {
  AttemptResultDto,
  CreateQuizDto,
  ListQuizzesQueryDto,
  PaginatedQuizzesResponseDto,
  QuizDetailDto,
  SubmitAttemptDto,
} from "@/types/api";

export const quizzesApi = {
  list(query: ListQuizzesQueryDto = {}): Promise<PaginatedQuizzesResponseDto> {
    return apiClient.get<PaginatedQuizzesResponseDto>("/quizzes", {
      auth: false,
      query: {
        topic: query.topic,
        difficulty: query.difficulty,
        page: query.page,
        limit: query.limit,
      },
    });
  },

  getBySlug(slug: string): Promise<QuizDetailDto> {
    return apiClient.get<QuizDetailDto>(`/quizzes/${encodeURIComponent(slug.trim())}`, {
      auth: false,
    });
  },

  submitAttempt(slug: string, payload: SubmitAttemptDto): Promise<AttemptResultDto> {
    return apiClient.post<AttemptResultDto>(
      `/quizzes/${encodeURIComponent(slug.trim())}/attempts`,
      payload,
    );
  },

  create(payload: CreateQuizDto): Promise<QuizDetailDto> {
    return apiClient.post<QuizDetailDto>("/quizzes", payload);
  },
};
