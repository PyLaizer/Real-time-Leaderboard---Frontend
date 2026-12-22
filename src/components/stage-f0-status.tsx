"use client";

import * as React from "react";
import { Moon, Sun, Wifi, WifiOff } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { env } from "@/lib/env";
import { useSocket } from "@/providers/socket-provider";

const emptySubscribe = () => () => {};

export function StageF0Status() {
  const { status, isConnected } = useSocket();
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <div className="w-full max-w-xl rounded-xl border border-border bg-card p-6 text-card-foreground shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
            Stage F0 Foundation
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            Real-Time Coding Quiz Leaderboard
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Next.js App Router, Tailwind CSS, shadcn/ui, TanStack Query, typed API client, and
            Socket.IO provider are configured and ready.
          </p>
        </div>

        <Button
          variant="outline"
          size="icon"
          aria-label="Toggle theme"
          onClick={() => setTheme(isDark ? "light" : "dark")}
        >
          {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </Button>
      </div>

      <div className="mt-6 grid gap-3 rounded-lg bg-muted/50 p-4 text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground">WebSocket (/leaderboard)</span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            {isConnected ? (
              <Wifi className="size-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <WifiOff className="size-4 text-amber-600 dark:text-amber-400" />
            )}
            <span className="capitalize">{status}</span>
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground">API Base URL</span>
          <code className="rounded bg-background px-2 py-0.5 font-mono text-xs">{env.apiUrl}</code>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground">WS Base URL</span>
          <code className="rounded bg-background px-2 py-0.5 font-mono text-xs">{env.wsUrl}</code>
        </div>
      </div>
    </div>
  );
}
