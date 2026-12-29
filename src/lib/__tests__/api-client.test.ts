import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient, ApiError } from "@/lib/api-client";
import { authStore } from "@/lib/auth-store";
import type { AuthTokensResponseDto } from "@/types/api";

const MOCK_USER = {
  id: "user-1",
  username: "ada_dev",
  email: "ada@example.com",
  displayName: "Ada Lovelace",
  role: "USER" as const,
  createdAt: "2026-01-01T00:00:00.000Z",
};

function makeTokens(accessToken: string, refreshToken: string): AuthTokensResponseDto {
  return {
    accessToken,
    refreshToken,
    tokenType: "Bearer",
    expiresIn: "15m",
    user: MOCK_USER,
  };
}

describe("authStore and apiClient", () => {
  beforeEach(() => {
    authStore.clearSession();
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    authStore.clearSession();
  });

  it("manages in-memory accessToken and localStorage refreshToken", () => {
    const listener = vi.fn();
    const unsubscribe = authStore.subscribe(listener);

    authStore.setSession(makeTokens("access-1", "refresh-1"));
    expect(authStore.getAccessToken()).toBe("access-1");
    expect(authStore.getRefreshToken()).toBe("refresh-1");
    expect(authStore.getSnapshot().isAuthenticated).toBe(true);
    expect(listener).toHaveBeenCalledTimes(1);

    authStore.clearSession();
    expect(authStore.getAccessToken()).toBeNull();
    expect(authStore.getRefreshToken()).toBeNull();
    expect(authStore.getSnapshot().isAuthenticated).toBe(false);
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
  });

  it("deduplicates concurrent 401 refreshes via single-flight POST /auth/refresh", async () => {
    authStore.setSession(makeTokens("expired-token", "refresh-1"));

    let refreshCalls = 0;
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input.toString();
      const headers = new Headers(init?.headers);

      if (url.endsWith("/auth/refresh")) {
        refreshCalls += 1;
        return new Response(JSON.stringify(makeTokens("fresh-token", "refresh-2")), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }

      if (headers.get("Authorization") === "Bearer expired-token") {
        return new Response(
          JSON.stringify({
            statusCode: 401,
            error: "Unauthorized",
            message: "Token expired",
            path: "/users/me",
            timestamp: new Date().toISOString(),
          }),
          { status: 401, headers: { "Content-Type": "application/json" } },
        );
      }

      return new Response(JSON.stringify({ ok: true, token: headers.get("Authorization") }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });

    const [res1, res2] = await Promise.all([
      apiClient.get<{ ok: boolean; token: string }>("/users/me"),
      apiClient.get<{ ok: boolean; token: string }>("/reports/me/stats"),
    ]);

    expect(refreshCalls).toBe(1);
    expect(res1.token).toBe("Bearer fresh-token");
    expect(res2.token).toBe("Bearer fresh-token");
    expect(authStore.getAccessToken()).toBe("fresh-token");
    expect(authStore.getRefreshToken()).toBe("refresh-2");
    expect(fetchMock).toHaveBeenCalled();
  });

  it("parses structured backend errors into ApiError", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          statusCode: 409,
          error: "Conflict",
          message: "Topic slug already exists",
          path: "/topics",
          timestamp: new Date().toISOString(),
        }),
        { status: 409, headers: { "Content-Type": "application/json" } },
      ),
    );

    try {
      await apiClient.post("/topics", { slug: "algorithms", name: "Algorithms" });
      expect.unreachable("Expected ApiError to be thrown");
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      expect(error).toMatchObject({
        statusCode: 409,
        message: "Topic slug already exists",
      });
    }
  });
});
