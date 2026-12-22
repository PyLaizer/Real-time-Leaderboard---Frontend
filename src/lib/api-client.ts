import type { AuthTokensResponseDto, ErrorResponsePayload } from "@/types/api";
import { authStore } from "./auth-store";
import { env } from "./env";

export type QueryParamValue = string | number | boolean | null | undefined;
export type QueryParams = Record<string, QueryParamValue>;

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  query?: QueryParams;
  body?: unknown;
  headers?: HeadersInit;
  signal?: AbortSignal;
  /** Attach Authorization header when an access token is in memory. Defaults to true. */
  auth?: boolean;
  /** Retry once via single-flight refresh on 401. Defaults to true. */
  retryOnUnauthorized?: boolean;
  /** Expected response body format. Defaults to "json". */
  responseType?: "json" | "text" | "void";
}

export class ApiError extends Error {
  readonly statusCode: number;
  readonly error: string;
  readonly messages: string[];
  readonly path: string;
  readonly timestamp: string;
  readonly details?: Record<string, unknown>;

  constructor(payload: ErrorResponsePayload) {
    const messages = Array.isArray(payload.message) ? payload.message : [payload.message];
    super(messages.join("; ") || payload.error || "Request failed");
    this.name = "ApiError";
    this.statusCode = payload.statusCode;
    this.error = payload.error;
    this.messages = messages;
    this.path = payload.path;
    this.timestamp = payload.timestamp;
    this.details = payload.details;
  }
}

function buildUrl(path: string, query?: QueryParams): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${env.apiUrl}${normalizedPath}`);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

async function parseErrorResponse(response: Response, fallbackPath: string): Promise<ApiError> {
  try {
    const data = (await response.json()) as Partial<ErrorResponsePayload>;
    if (typeof data.statusCode === "number" && data.message !== undefined) {
      return new ApiError({
        statusCode: data.statusCode,
        error: data.error ?? response.statusText,
        message: data.message,
        path: data.path ?? fallbackPath,
        timestamp: data.timestamp ?? new Date().toISOString(),
        details: data.details,
      });
    }
  } catch {
    // Response body is not JSON; fall through to generic payload.
  }

  return new ApiError({
    statusCode: response.status,
    error: response.statusText || "Request Error",
    message: response.statusText || `HTTP ${response.status}`,
    path: fallbackPath,
    timestamp: new Date().toISOString(),
  });
}

// Single-flight refresh promise to guarantee concurrent 401s never replay a rotated refresh token.
let refreshPromise: Promise<AuthTokensResponseDto | null> | null = null;

/**
 * Performs a single-flight POST /auth/refresh using the refresh token stored in localStorage.
 * If a refresh is already in progress, all callers await the same promise.
 */
export async function refreshAccessToken(): Promise<AuthTokensResponseDto | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  const refreshToken = authStore.getRefreshToken();
  if (!refreshToken) {
    authStore.clearSession();
    return null;
  }

  const startVersion = authStore.getSessionVersion();

  refreshPromise = (async () => {
    try {
      const response = await fetch(buildUrl("/auth/refresh"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        if (response.status === 400 || response.status === 401 || response.status === 403) {
          if (authStore.getSessionVersion() === startVersion) {
            authStore.clearSession();
          }
        }
        return null;
      }

      const tokens = (await response.json()) as AuthTokensResponseDto;
      if (authStore.getSessionVersion() !== startVersion) {
        // Session was explicitly cleared or replaced (e.g., user logged out) while refresh was in flight.
        return null;
      }

      authStore.setSession(tokens);
      return tokens;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

/**
 * Silent refresh helper intended for app mount: if a refresh token exists in localStorage
 * and no access token is currently in memory, attempts a single-flight refresh.
 */
export async function silentRefreshSession(): Promise<AuthTokensResponseDto | null> {
  if (authStore.getAccessToken()) {
    return null;
  }
  if (!authStore.getRefreshToken()) {
    return null;
  }
  return refreshAccessToken();
}

const AUTH_NO_RETRY_PATHS = new Set(["/auth/login", "/auth/register", "/auth/refresh"]);

async function executeFetch(
  url: string,
  options: ApiRequestOptions,
  tokenOverride?: string | null,
): Promise<Response> {
  const headers = new Headers(options.headers);
  const attachAuth = options.auth !== false;
  const token = tokenOverride !== undefined ? tokenOverride : authStore.getAccessToken();

  if (attachAuth && token) {
    if (tokenOverride !== undefined || !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  if (options.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (!headers.has("Accept")) {
    headers.set(
      "Accept",
      options.responseType === "text" ? "text/csv, text/plain" : "application/json",
    );
  }

  return fetch(url, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = buildUrl(normalizedPath, options.query);

  const initialToken = authStore.getAccessToken();
  let response = await executeFetch(url, options);

  const canRetryUnauthorized =
    response.status === 401 &&
    options.auth !== false &&
    options.retryOnUnauthorized !== false &&
    !AUTH_NO_RETRY_PATHS.has(normalizedPath);

  if (canRetryUnauthorized) {
    const latestToken = authStore.getAccessToken();
    if (latestToken && latestToken !== initialToken) {
      response = await executeFetch(url, options, latestToken);
    } else if (authStore.getRefreshToken()) {
      const refreshed = await refreshAccessToken();
      if (refreshed?.accessToken) {
        response = await executeFetch(url, options, refreshed.accessToken);
      }
    }
  }

  if (!response.ok) {
    throw await parseErrorResponse(response, normalizedPath);
  }

  if (response.status === 204 || options.responseType === "void") {
    return undefined as T;
  }

  if (options.responseType === "text") {
    return (await response.text()) as T;
  }

  return (await response.json()) as T;
}

export const apiClient = {
  get<T>(path: string, options?: Omit<ApiRequestOptions, "method" | "body">): Promise<T> {
    return apiRequest<T>(path, { ...options, method: "GET" });
  },

  post<T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "method" | "body">,
  ): Promise<T> {
    return apiRequest<T>(path, { ...options, method: "POST", body });
  },

  patch<T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "method" | "body">,
  ): Promise<T> {
    return apiRequest<T>(path, { ...options, method: "PATCH", body });
  },

  delete<T>(path: string, options?: Omit<ApiRequestOptions, "method">): Promise<T> {
    return apiRequest<T>(path, { ...options, method: "DELETE" });
  },
};
