import { apiClient } from "@/lib/api-client";
import type { PrivateUserProfileDto, PublicUserProfileDto, UpdateProfileDto } from "@/types/api";

export const usersApi = {
  getMe(): Promise<PrivateUserProfileDto> {
    return apiClient.get<PrivateUserProfileDto>("/users/me");
  },

  updateMe(payload: UpdateProfileDto): Promise<PrivateUserProfileDto> {
    return apiClient.patch<PrivateUserProfileDto>("/users/me", payload);
  },

  getPublicProfile(username: string): Promise<PublicUserProfileDto> {
    return apiClient.get<PublicUserProfileDto>(`/users/${encodeURIComponent(username.trim())}`, {
      auth: false,
    });
  },
};
