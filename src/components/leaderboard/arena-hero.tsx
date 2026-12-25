"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "cn";
import { ArrowRight, Radio } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { buttonVariants } from "@/components/ui/button";
import { formatDelta, formatRank } from "@/lib/format";
import { useSocket } from "@/providers/socket-provider";

export interface LiveActivityEvent {
  id: string;
  username: string;
  displayName: string;
  scoreDelta: number;
  newRank: number | null;
  scopeLabel: string;
  updatedAt: string;
}

interface ArenaHeroProps {
  totalPlayers: number;
  topicsCount: number;
  liveEvents: LiveActivityEvent[];
  onBrowseTopics?: () => void;
}

function formatRelativeSeconds(iso: string, nowMs: number): string {
  if (nowMs === 0) {
    return "just now";
  }
  const diffSec = Math.max(0, Math.floor((nowMs - new Date(iso).getTime()) / 1000));
  if (diffSec < 5) {
    return "just now";
  }
  if (diffSec < 60) {
    return `${diffSec}s ago`;
  }
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) {
    return `${mins}m ago`;
  }
  return `${Math.floor(mins / 60)}h ago`;
}

export function ArenaHero({
  totalPlayers,
  topicsCount,
  liveEvents,
  onBrowseTopics,
}: ArenaHeroProps) {
  const { isConnected } = useSocket();
  const [nowMs, setNowMs] = React.useState(0);

  React.useEffect(() => {
    if (liveEvents.length === 0) {
      return;
    }
    const timer = window.setInterval(() => setNowMs(Date.now()), 5_000);
    return () => window.clearInterval(timer);
  }, [liveEvents.length]);

  return (
    <section className="dot-grid-bg border border-border bg-card p-6 sm:p-8">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        {/* Left Column (7 cols) */}
        <div className="flex flex-col items-start gap-4 lg:col-span-7">
          <span className="inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            Real-Time Competitive Coding Arena
          </span>

          <h1 className="font-heading text-4xl leading-[1.08] font-bold tracking-tight text-balance text-foreground sm:text-[44px] sm:leading-[48px]">
            Code Fast. Climb Live.
          </h1>

          <p className="max-w-prose text-[15px] leading-[22px] text-pretty text-muted-foreground">
            Server-graded coding quizzes with speed bonuses, tie-breaking precision, and instant
            live rank updates across global and per-topic leaderboards.
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Link
              href="/quizzes"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-10 gap-2 px-4 font-semibold",
              )}
            >
              Start a Coding Quiz
              <ArrowRight className="size-4" />
            </Link>

            <button
              type="button"
              onClick={onBrowseTopics}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 bg-card px-4 font-semibold",
              )}
            >
              Browse Topics
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 font-mono text-xs text-muted-foreground tabular-nums">
            <span>{totalPlayers.toLocaleString("en-US")} Ranked Coders</span>
            <span aria-hidden="true">·</span>
            <span>
              {topicsCount} {topicsCount === 1 ? "Topic" : "Topics"}
            </span>
            <span aria-hidden="true">·</span>
            <span>{isConnected ? "Real-Time Sync Active" : "Syncing Live Feed"}</span>
          </div>
        </div>

        {/* Right Column (5 cols): Live Rank Activity Telemetry Card */}
        <div className="lg:col-span-5">
          <div className="overflow-hidden border border-border bg-background">
            <div className="flex items-center justify-between border-b border-border bg-muted px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "size-2 rounded-full",
                    isConnected ? "bg-pulse-live" : "bg-warning",
                  )}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold tracking-[0.08em] text-foreground uppercase">
                  Live Rank Activity
                </span>
              </div>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {isConnected ? "LIVE STREAM" : "CONNECTING"}
              </span>
            </div>

            {liveEvents.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 px-4 py-8 text-center">
                <Radio className="size-5 text-muted-foreground/60" />
                <p className="text-xs font-medium text-foreground">
                  Listening for live quiz finishes
                </p>
                <p className="max-w-xs font-mono text-[11px] text-muted-foreground">
                  Score deltas and rank jumps appear here the instant a player submits.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border" aria-live="polite">
                <AnimatePresence initial={false}>
                  {liveEvents.slice(0, 4).map((event) => (
                    <motion.li
                      key={event.id}
                      initial={{ opacity: 0, y: -12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="flex items-center justify-between gap-2 px-4 py-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-1.5 font-mono text-xs">
                        <Link
                          href={`/players/${encodeURIComponent(event.username)}`}
                          className="truncate font-semibold text-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          @{event.username}
                        </Link>
                        <span className="shrink-0 bg-pulse-lime px-1.5 py-0.5 text-[11px] font-semibold text-pulse-lime-foreground tabular-nums">
                          {formatDelta(event.scoreDelta)}
                        </span>
                        <span className="truncate text-muted-foreground">
                          → {event.newRank ? formatRank(event.newRank) : ""} {event.scopeLabel}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
                        {formatRelativeSeconds(event.updatedAt, nowMs)}
                      </span>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
