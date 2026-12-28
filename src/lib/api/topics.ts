import { apiClient } from "@/lib/api-client";
import type { CreateTopicDto, TopicResponseDto } from "@/types/api";

export const topicsApi = {
  list(): Promise<TopicResponseDto[]> {
    return apiClient.get<TopicResponseDto[]>("/topics", { auth: false });
  },

  create(payload: CreateTopicDto): Promise<TopicResponseDto> {
    return apiClient.post<TopicResponseDto>("/topics", payload);
  },
};
