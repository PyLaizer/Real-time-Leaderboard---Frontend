"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { AlertCircle, ArrowRight, Lock, RefreshCw, Target } from "lucide-react";
import { TopicEmblem } from "@/components/quizzes/topic-emblem";
import { Button, buttonVariants } from "@/components/ui/button";
import { RadialAccuracyGauge } from "@/components/ui/radial-accuracy-gauge";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api-client";
import { reportsApi } from "@/lib/api/reports";
import { formatDurationMs, formatScore } from "@/lib/format";
import { useAuth } from "@/providers/auth-provider";

export function MyStatsPanel() {
  const { isAuthenticated, isInitializing } = useAuth();

  const statsQuery = useQuery({
    queryKey: ["reports", "me", "stats"],
    queryFn: () => reportsApi.getMyStats(),
    enabled: isAuthenticated,
    staleTime: 30_000,
  });

  if (isInitializing || (isAuthenticated && statsQuery.isLoading)) {
    return (
      <section aria-label="My Stats" className="flex flex-col gap-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="space-y-2 border border-border bg-card p-5">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-7 w-28" />
              <Skeleton className="h-3.5 w-32" />
            </div>
          ))}
        </div>
        <div className="space-y-3 border border-border bg-card p-6">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </section>
    );
  }

  if (!isAuthenticated) {
    return (
      <section
        aria-label="Sign in required for personal stats"
        className="flex flex-col items-center justify-center gap-4 border border-border bg-card px-6 py-16 text-center"
      >
        <div className="flex size-12 items-center justify-center border border-border bg-muted">
          <Lock className="size-5 text-primary" aria-hidden="true" />
        </div>
        <div className="max-w-md space-y-1.5">
          <h2 className="font-heading text-xl font-semibold text-foreground">
            Sign in to view your performance telemetry
          </h2>
          <p className="text-sm text-muted-foreground">
            Track your cumulative points, overall accuracy, average completion speed, and per-topic
            breakdown across every quiz you complete.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link
            href="/login?next=%2Freports%3Ftab%3Dme"
            className={cn(buttonVariants({ variant: "default" }), "font-semibold")}
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className={cn(buttonVariants({ variant: "outline" }), "font-semibold")}
          >
            Create Account
          </Link>
        </div>
      </section>
    );
  }

  if (statsQuery.isError) {
    const message =
      statsQuery.error instanceof ApiError
        ? statsQuery.error.message
        : "Could not load your performance statistics.";

    return (
      <section
        aria-label="Personal stats error"
        className="flex flex-col items-center justify-center gap-3 border border-border bg-card px-6 py-14 text-center"
      >
        <AlertCircle className="size-8 text-destructive" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-heading text-base font-semibold text-foreground">
            Unable to load your stats
          </p>
          <p className="max-w-md text-sm text-muted-foreground">{message}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void statsQuery.refetch()}
          className="gap-1.5"
        >
          <RefreshCw className="size-3.5" aria-hidden="true" />
          Retry
        </Button>
      </section>
    );
  }

  const stats = statsQuery.data;
  if (!stats || stats.totalAttempts === 0) {
    return (
      <section
        aria-label="No quiz attempts yet"
        className="flex flex-col items-center justify-center gap-4 border border-border bg-card px-6 py-16 text-center"
      >
        <Target className="size-8 text-muted-foreground" aria-hidden="true" />
        <div className="max-w-md space-y-1">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            No quiz attempts recorded yet
          </h2>
          <p className="text-sm text-muted-foreground">
            Complete your first timed coding quiz to unlock personal accuracy, speed, and topic
            mastery telemetry.
          </p>
        </div>
        <Link href="/quizzes" className={cn(buttonVariants({ variant: "default" }), "gap-1.5")}>
          Browse Quizzes
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </section>
    );
  }

  const clampedAccuracy = Math.max(0, Math.min(100, stats.overallAccuracyPercent));

  return (
    <section aria-label="Personal Performance Telemetry" className="flex flex-col gap-6">
      {/* 4 KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border border-border bg-card p-5">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Total Points Earned
          </span>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-primary">
            {stats.totalPointsEarned.toLocaleString("en-US")}
          </p>
          <span className="mt-1 block font-mono text-xs tabular-nums text-muted-foreground">
            Avg {formatScore(Math.round(stats.averageScore))} / attempt
          </span>
        </div>

        <div className="border border-border bg-card p-5">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Quizzes Completed
          </span>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-foreground">
            {stats.quizzesCompleted.toLocaleString("en-US")}
          </p>
          <span className="mt-1 block font-mono text-xs tabular-nums text-muted-foreground">
            {stats.totalAttempts.toLocaleString("en-US")} total{" "}
            {stats.totalAttempts === 1 ? "attempt" : "attempts"}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 border border-border bg-card p-5">
          <div>
            <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              Overall Accuracy
            </span>
            <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-foreground dark:text-pulse-live">
              {stats.overallAccuracyPercent.toFixed(1)}%
            </p>
            <span className="mt-1 block font-mono text-xs text-muted-foreground">
              Across all quizzes
            </span>
          </div>
          <RadialAccuracyGauge percent={clampedAccuracy} />
        </div>

        <div className="border border-border bg-card p-5">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Personal Best Score
          </span>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-foreground">
            {formatScore(stats.personalBestScore)}
          </p>
          <span className="mt-1 block font-mono text-xs tabular-nums text-muted-foreground">
            Avg time {formatDurationMs(stats.averageCompletionTimeMs)}
          </span>
        </div>
      </div>

      {/* Topic Breakdown Table */}
      <div className="overflow-hidden border border-border bg-card">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-6 py-4">
          <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
            Topic Breakdown · @{stats.user.username}
          </h2>
          <Link
            href={`/players/${encodeURIComponent(stats.user.username)}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            Public Player Page
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </header>

        {stats.topicBreakdown.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-muted-foreground">
            No topic-level breakdown available yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-muted/60">
                  <th className="px-6 py-3 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    Topic
                  </th>
                  <th className="px-3 py-3 text-right text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    Points Earned
                  </th>
                  <th className="px-3 py-3 text-right text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    Attempts
                  </th>
                  <th className="px-3 py-3 text-right text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    Avg Score
                  </th>
                  <th className="px-3 py-3 text-right text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    Best Score
                  </th>
                  <th className="px-6 py-3 text-right text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    Accuracy
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {stats.topicBreakdown.map((item) => {
                  const pct = Math.max(0, Math.min(100, item.accuracyPercent));
                  return (
                    <tr
                      key={item.topicId}
                      className="transition-colors duration-100 hover:bg-muted/50"
                    >
                      <td className="px-6 py-4">
                        <Link
                          href={`/quizzes?topic=${encodeURIComponent(item.topicSlug)}`}
                          className="group inline-flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <TopicEmblem slug={item.topicSlug} />
                          <div className="flex flex-col">
                            <span className="text-sm font-semibold text-foreground group-hover:text-primary group-hover:underline">
                              {item.topicName}
                            </span>
                            <span className="font-mono text-xs text-muted-foreground">
                              /{item.topicSlug}
                            </span>
                          </div>
                        </Link>
                      </td>
                      <td className="px-3 py-4 text-right font-mono text-sm font-semibold tabular-nums text-primary">
                        {formatScore(item.totalPointsEarned)}
                      </td>
                      <td className="px-3 py-4 text-right font-mono text-xs tabular-nums text-muted-foreground">
                        {item.attemptsCount.toLocaleString("en-US")}
                      </td>
                      <td className="px-3 py-4 text-right font-mono text-xs tabular-nums text-foreground">
                        {formatScore(Math.round(item.averageScore))}
                      </td>
                      <td className="px-3 py-4 text-right font-mono text-xs tabular-nums text-foreground">
                        {formatScore(item.bestScore)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-2.5">
                          <div
                            className="h-1.5 w-14 overflow-hidden rounded-full bg-muted"
                            aria-hidden="true"
                          >
                            <div
                              className="h-full rounded-full bg-pulse-live"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs tabular-nums text-foreground dark:text-pulse-live">
                            {item.accuracyPercent.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
