export function formatRank(rank: number | null | undefined): string {
  if (rank == null || rank <= 0) {
    return "—";
  }
  return rank < 10 ? `#0${rank}` : `#${rank}`;
}

export function formatScore(score: number | null | undefined): string {
  if (score == null) {
    return "—";
  }
  return `${score.toLocaleString("en-US")} pts`;
}

export function formatDelta(delta: number): string {
  if (delta > 0) {
    return `+${delta.toLocaleString("en-US")} pts`;
  }
  if (delta < 0) {
    return `${delta.toLocaleString("en-US")} pts`;
  }
  return "0 pts";
}

export function formatDurationMs(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function getInitials(displayName: string, username?: string): string {
  const source = (displayName || username || "?").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function decodePathSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

const DISALLOWED_REDIRECT_PREFIXES = ["/login", "/register"];

export function getSafeRedirectPath(nextParam: string | null | undefined, fallback = "/"): string {
  if (!nextParam) {
    return fallback;
  }
  const trimmed = nextParam.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    /[\x00-\x1f\x7f]/.test(trimmed)
  ) {
    return fallback;
  }
  const pathname = trimmed.split(/[?#]/, 1)[0];
  if (
    DISALLOWED_REDIRECT_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    )
  ) {
    return fallback;
  }
  return trimmed;
}
