const DEFAULT_BACKEND_URL = "http://localhost:3000";

function normalizeBaseUrl(url: string | undefined): string {
  const raw = url?.trim() || DEFAULT_BACKEND_URL;
  return raw.replace(/\/+$/, "");
}

export const env = {
  apiUrl: normalizeBaseUrl(process.env.NEXT_PUBLIC_API_URL),
  wsUrl: normalizeBaseUrl(process.env.NEXT_PUBLIC_WS_URL),
} as const;
