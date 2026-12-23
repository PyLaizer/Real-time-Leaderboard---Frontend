import { apiClient } from "@/lib/api-client";
import type { AuthTokensResponseDto, LoginDto, RefreshTokenDto, RegisterDto } from "@/types/api";

export const authApi = {
  register(payload: RegisterDto): Promise<AuthTokensResponseDto> {
    return apiClient.post<AuthTokensResponseDto>("/auth/register", payload, {
      auth: false,
      retryOnUnauthorized: false,
    });
  },

  login(payload: LoginDto): Promise<AuthTokensResponseDto> {
    return apiClient.post<AuthTokensResponseDto>("/auth/login", payload, {
      auth: false,
      retryOnUnauthorized: false,
    });
  },

  logout(payload: RefreshTokenDto): Promise<void> {
    return apiClient.post<void>("/auth/logout", payload, {
      auth: false,
      retryOnUnauthorized: false,
      responseType: "void",
    });
  },

  logoutAll(): Promise<void> {
    return apiClient.post<void>("/auth/logout-all", undefined, {
      responseType: "void",
    });
  },
};
