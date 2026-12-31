import { apiClient } from "@/lib/api-client";
import type {
  AdminQuizDetailDto,
  AttemptResultDto,
  CreateQuizDto,
  ListAdminQuizzesQueryDto,
  ListQuizzesQueryDto,
  PaginatedQuizzesResponseDto,
  QuizDetailDto,
  SubmitAttemptDto,
  UpdateQuizDto,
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

  listAdmin(query: ListAdminQuizzesQueryDto = {}): Promise<PaginatedQuizzesResponseDto> {
    return apiClient.get<PaginatedQuizzesResponseDto>("/quizzes/admin", {
      query: {
        status: query.status,
        topic: query.topic,
        difficulty: query.difficulty,
        page: query.page,
        limit: query.limit,
      },
    });
  },

  getAdminBySlug(slug: string): Promise<AdminQuizDetailDto> {
    return apiClient.get<AdminQuizDetailDto>(`/quizzes/admin/${encodeURIComponent(slug.trim())}`);
  },

  update(slug: string, payload: UpdateQuizDto): Promise<AdminQuizDetailDto> {
    return apiClient.patch<AdminQuizDetailDto>(
      `/quizzes/${encodeURIComponent(slug.trim())}`,
      payload,
    );
  },

  remove(slug: string): Promise<void> {
    return apiClient.delete<void>(`/quizzes/${encodeURIComponent(slug.trim())}`, {
      responseType: "void",
    });
  },
};
