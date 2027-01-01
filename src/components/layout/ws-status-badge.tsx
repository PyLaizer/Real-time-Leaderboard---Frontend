"use client";

import { cn } from "cn";
import { useSocket } from "@/providers/socket-provider";

export function WsStatusBadge({ className }: { className?: string }) {
  const { status } = useSocket();

  if (status === "connected") {
    return (
      <span
        role="status"
        aria-label="Live WebSocket connected"
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-pulse-live/40 bg-card px-2.5 py-1 text-[11px] font-semibold tracking-wider text-foreground uppercase",
          className,
        )}
      >
        <span className="relative flex size-2" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pulse-live opacity-65" />
          <span className="relative inline-flex size-2 rounded-full bg-pulse-live" />
        </span>
        Live
      </span>
    );
  }

  if (status === "connecting" || status === "idle") {
    return (
      <span
        role="status"
        aria-label="WebSocket connecting"
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-warning/30 bg-warning/15 px-2.5 py-1 text-[11px] font-semibold tracking-wider text-foreground uppercase",
          className,
        )}
      >
        <span className="size-2 animate-pulse rounded-full bg-warning" aria-hidden="true" />
        Syncing
      </span>
    );
  }

  return (
    <span
      role="status"
      aria-label="WebSocket offline"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-2.5 py-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase",
        className,
      )}
    >
      <span className="size-2 rounded-full bg-muted-foreground/50" aria-hidden="true" />
      Offline
    </span>
  );
}
