import { apiClient } from "@/lib/api-client";
import type { TopicResponseDto } from "@/types/api";

export const topicsApi = {
  list(): Promise<TopicResponseDto[]> {
    return apiClient.get<TopicResponseDto[]>("/topics", { auth: false });
  },
};
