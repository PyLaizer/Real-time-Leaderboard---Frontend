"use client";

import Link from "next/link";
import { cn } from "cn";
import { AlertCircle, ArrowRight, Compass, Lock } from "lucide-react";
import { motion } from "motion/react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRank, formatScore } from "@/lib/format";
import type { MyRankResponseDto } from "@/types/api";

interface AroundMeCardProps {
  isAuthenticated: boolean;
  isInitializing: boolean;
  data?: MyRankResponseDto;
  isLoading: boolean;
  isError: boolean;
}

export function AroundMeCard({
  isAuthenticated,
  isInitializing,
  data,
  isLoading,
  isError,
}: AroundMeCardProps) {
  return (
    <aside className="border border-border bg-card lg:sticky lg:top-24">
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <h2 className="font-heading text-lg font-semibold text-foreground">
          Your Rank &amp; Around Me
        </h2>
        <Compass className="size-4 text-muted-foreground" aria-hidden="true" />
      </div>

      {isInitializing || (isAuthenticated && isLoading) ? (
        <div className="flex flex-col gap-3 p-6">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-2 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      ) : !isAuthenticated ? (
        <div className="flex flex-col gap-4 p-6">
          <div className="flex size-10 items-center justify-center border border-border bg-muted">
            <Lock className="size-4 text-muted-foreground" />
          </div>
          <div className="space-y-1">
            <p className="font-heading text-base font-semibold text-foreground">
              Track your live rank
            </p>
            <p className="text-sm text-muted-foreground">
              Sign in to see your standing, percentile progress, and the closest rivals above and
              below you.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <Link
              href="/login"
              className={cn(buttonVariants({ variant: "outline" }), "h-9 font-semibold")}
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className={cn(buttonVariants({ variant: "default" }), "h-9 font-semibold")}
            >
              Get Started
            </Link>
          </div>
        </div>
      ) : isError ? (
        <div className="flex items-center gap-2 p-6 text-sm text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          <span>Unable to load your standing right now.</span>
        </div>
      ) : !data || !data.ranked || data.rank === null ? (
        <div className="flex flex-col gap-4 p-6">
          <div className="space-y-1">
            <p className="font-heading text-base font-semibold text-foreground">Not ranked yet</p>
            <p className="text-sm text-muted-foreground">
              Complete a coding quiz in this scope to enter the standings and unlock nearby rivals.
            </p>
          </div>
          <Link
            href="/quizzes"
            className={cn(buttonVariants({ variant: "default" }), "h-9 gap-1.5 font-semibold")}
          >
            Take a Quiz
            <ArrowRight className="size-4" />
          </Link>
        </div>
      ) : (
        <>
          {/* Personal Standing Summary */}
          <div className="flex flex-col gap-3 border-b border-border p-6">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-3xl font-bold text-foreground tabular-nums">
                {formatRank(data.rank)}
              </span>
              <span className="font-mono text-base font-semibold text-primary tabular-nums">
                {formatScore(data.score)}
              </span>
            </div>

            {data.percentile !== null && data.totalPlayers > 0 && (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between font-mono text-xs text-muted-foreground tabular-nums">
                  <span className="font-semibold text-foreground">
                    Top {Math.max(0.1, (data.rank / data.totalPlayers) * 100).toFixed(1)}%
                  </span>
                  <span>of {data.totalPlayers.toLocaleString("en-US")} players</span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Your leaderboard percentile"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(data.percentile)}
                  className="h-2 w-full overflow-hidden rounded-full bg-muted"
                >
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, Math.max(4, data.percentile))}%` }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="h-full rounded-full bg-primary"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Nearby Competitors List */}
          <div className="divide-y divide-border">
            {data.nearby.map((neighbor) => {
              const isMe = Boolean(neighbor.isCurrentUser) || neighbor.userId === data.user.id;
              return (
                <Link
                  key={neighbor.userId}
                  href={`/players/${encodeURIComponent(neighbor.username)}`}
                  className={cn(
                    "flex items-center justify-between gap-3 px-6 py-3 transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                    isMe
                      ? "border-l-2 border-l-primary bg-accent font-semibold"
                      : "hover:bg-muted/60",
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={cn(
                        "w-8 shrink-0 font-mono text-xs tabular-nums",
                        isMe ? "font-semibold text-primary" : "font-medium text-muted-foreground",
                      )}
                    >
                      {formatRank(neighbor.rank)}
                    </span>
                    <span
                      className={cn(
                        "truncate font-mono text-xs text-foreground",
                        isMe ? "font-semibold" : "font-medium",
                      )}
                    >
                      @{neighbor.username}
                      {isMe && <span className="ml-1 font-sans text-primary">(You)</span>}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 font-mono text-xs text-foreground tabular-nums",
                      isMe ? "font-semibold" : "font-medium",
                    )}
                  >
                    {formatScore(neighbor.score)}
                  </span>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </aside>
  );
}
