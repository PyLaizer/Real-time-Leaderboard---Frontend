"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  Target,
  Trophy,
  UserX,
} from "lucide-react";
import { motion } from "motion/react";
import { TopicEmblem } from "@/components/quizzes/topic-emblem";
import { AmbientHeroSurface } from "@/components/ui/ambient-hero-surface";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadialAccuracyGauge } from "@/components/ui/radial-accuracy-gauge";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api-client";
import { leaderboardsApi } from "@/lib/api/leaderboards";
import { reportsApi } from "@/lib/api/reports";
import { usersApi } from "@/lib/api/users";
import {
  decodePathSegment,
  formatDate,
  formatDurationMs,
  formatRank,
  formatScore,
  getInitials,
} from "@/lib/format";

export function PublicPlayerView({ username }: { username: string }) {
  const normalizedUsername = decodePathSegment(username).trim().toLowerCase();

  const profileQuery = useQuery({
    queryKey: ["players", normalizedUsername, "profile"],
    queryFn: () => usersApi.getPublicProfile(normalizedUsername),
  });

  const rankQuery = useQuery({
    queryKey: ["players", normalizedUsername, "rank", "global", "all_time"],
    queryFn: () => leaderboardsApi.getUserRank(normalizedUsername, { period: "all_time" }),
    enabled: profileQuery.isSuccess,
  });

  const statsQuery = useQuery({
    queryKey: ["players", normalizedUsername, "stats"],
    queryFn: () => reportsApi.getUserStats(normalizedUsername),
    enabled: profileQuery.isSuccess,
  });

  if (profileQuery.isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-32 w-full rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (profileQuery.isError) {
    const isNotFound =
      profileQuery.error instanceof ApiError && profileQuery.error.statusCode === 404;

    return (
      <div className="mx-auto flex max-w-lg flex-col items-center justify-center gap-4 px-4 py-20 text-center">
        <div className="flex size-14 items-center justify-center rounded-full border border-border bg-card">
          {isNotFound ? (
            <UserX className="size-6 text-muted-foreground" />
          ) : (
            <AlertCircle className="size-6 text-destructive" />
          )}
        </div>
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">
            {isNotFound ? "Player not found" : "Unable to load player"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isNotFound
              ? `No competitor exists with handle @${normalizedUsername}.`
              : "Something went wrong while fetching this player's profile."}
          </p>
        </div>
        <Link href="/" className={cn(buttonVariants({ variant: "outline" }), "gap-1.5")}>
          <ArrowLeft className="size-4" />
          Back to Leaderboard
        </Link>
      </div>
    );
  }

  const profile = profileQuery.data;
  if (!profile) {
    return null;
  }

  const rank = rankQuery.data;
  const stats = statsQuery.data;

  const standingTopBarClass =
    rank?.ranked && rank.rank === 1
      ? "bg-podium-gold"
      : rank?.ranked && rank.rank === 3
        ? "bg-podium-bronze"
        : "bg-podium-silver";

  const avatarTintClass =
    rank?.ranked && rank.rank === 1
      ? "bg-podium-gold-tint"
      : rank?.ranked && rank.rank === 2
        ? "bg-podium-silver-tint"
        : rank?.ranked && rank.rank === 3
          ? "bg-podium-bronze-tint"
          : "bg-accent";

  const standingSurfaceClass =
    rank?.ranked && rank.rank === 1
      ? "podium-gold-surface border-podium-gold"
      : rank?.ranked && rank.rank === 2
        ? "podium-silver-surface border-podium-silver"
        : rank?.ranked && rank.rank === 3
          ? "podium-bronze-surface border-podium-bronze"
          : "border-border bg-card";

  const standingTierLabel =
    rank?.ranked && rank.rank === 1
      ? "Champion"
      : rank?.ranked && rank.rank === 2
        ? "Runner-Up"
        : rank?.ranked && rank.rank === 3
          ? "3rd Place"
          : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-8"
    >
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-3.5" />
          Leaderboard
        </Link>
      </div>

      {/* Player Header + Global All-Time Rank */}
      <div className="grid items-stretch gap-4 lg:grid-cols-12">
        <AmbientHeroSurface
          className="flex items-center lg:col-span-7"
          contentClassName="flex h-full w-full items-center gap-6 p-8"
        >
          <Avatar className="size-16 shrink-0 border border-border">
            <AvatarFallback
              className={cn("font-heading text-2xl font-semibold text-foreground", avatarTintClass)}
            >
              {getInitials(profile.displayName, profile.username)}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              Competitor Profile
            </p>
            <h1 className="font-heading text-[28px] leading-[34px] font-bold tracking-tight">
              {profile.displayName}
            </h1>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
              <span className="font-mono text-foreground">@{profile.username}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs">
                <Calendar className="size-3.5" />
                Joined {formatDate(profile.createdAt)}
              </span>
            </div>
          </div>
        </AmbientHeroSurface>

        {/* Global All-Time Rank Card with Flush 4px Top-Accent Bar */}
        <Card className={cn("gap-0 overflow-hidden py-0 lg:col-span-5", standingSurfaceClass)}>
          <div className={cn("h-1 w-full shrink-0", standingTopBarClass)} aria-hidden="true" />
          <CardHeader className="flex flex-row items-center justify-between gap-2 px-6 pt-6 pb-2">
            <p className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              Global All-Time Standing
            </p>
            {standingTierLabel && (
              <span className="rounded-full border border-border bg-card/80 px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                {standingTierLabel}
              </span>
            )}
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between gap-4 px-6 pb-6">
            {rankQuery.isLoading ? (
              <Skeleton className="h-16 w-full" />
            ) : rankQuery.isError ? (
              <div className="flex items-center gap-2 py-2 text-sm text-destructive">
                <AlertCircle className="size-4 shrink-0" />
                <span>Live rank temporarily unavailable.</span>
              </div>
            ) : rank && rank.ranked && rank.rank !== null ? (
              <>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-3xl font-bold tracking-tight text-foreground tabular-nums">
                    {formatRank(rank.rank)}
                  </span>
                  <span className="font-mono text-lg font-semibold text-primary tabular-nums">
                    {formatScore(rank.score)}
                  </span>
                </div>
                {rank.percentile !== null && rank.totalPlayers > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between font-mono text-xs text-muted-foreground tabular-nums">
                      <span>
                        Top {Math.max(0.1, (rank.rank / rank.totalPlayers) * 100).toFixed(1)}%
                      </span>
                      <span>of {rank.totalPlayers.toLocaleString("en-US")} ranked players</span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label="Global leaderboard percentile"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(rank.percentile)}
                      className="h-2 w-full overflow-hidden rounded-full bg-muted"
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, Math.max(4, rank.percentile))}%` }}
                        transition={{ duration: 0.45, ease: "easeOut" }}
                        className="h-full rounded-full bg-primary"
                      />
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="py-2 text-sm text-muted-foreground">
                Not ranked on the global all-time leaderboard yet.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Telemetry KPI Grid */}
      {statsQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
        </div>
      ) : statsQuery.isError ? (
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-2.5 p-6 text-sm text-destructive">
            <AlertCircle className="size-4 shrink-0" />
            <span>Unable to load player performance statistics right now.</span>
          </CardContent>
        </Card>
      ) : stats ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border-border bg-card">
              <CardContent className="p-5">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-[11px] font-semibold tracking-wider uppercase">
                    Total Points
                  </span>
                  <Trophy className="size-4 text-primary" />
                </div>
                <p className="mt-2 font-mono text-2xl font-bold tabular-nums">
                  {stats.totalPointsEarned.toLocaleString("en-US")}
                </p>
                <p className="mt-1 font-mono text-xs text-muted-foreground tabular-nums">
                  Best single: {formatScore(stats.personalBestScore)}
                </p>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardContent className="p-5">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-[11px] font-semibold tracking-wider uppercase">
                    Quizzes Completed
                  </span>
                  <CheckCircle2 className="size-4 text-pulse-live" />
                </div>
                <p className="mt-2 font-mono text-2xl font-bold tabular-nums">
                  {stats.quizzesCompleted}
                </p>
                <p className="mt-1 font-mono text-xs text-muted-foreground tabular-nums">
                  {stats.totalAttempts} total attempts
                </p>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardContent className="flex items-center justify-between gap-3 p-5">
                <div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <span className="text-[11px] font-semibold tracking-wider uppercase">
                      Overall Accuracy
                    </span>
                    <Target className="size-3.5 text-primary" aria-hidden="true" />
                  </div>
                  <p className="mt-2 font-mono text-2xl font-bold tabular-nums">
                    {stats.overallAccuracyPercent.toFixed(1)}%
                  </p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground tabular-nums">
                    Avg score: {Math.round(stats.averageScore)} pts
                  </p>
                </div>
                <RadialAccuracyGauge percent={stats.overallAccuracyPercent} />
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardContent className="p-5">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-[11px] font-semibold tracking-wider uppercase">
                    Avg Completion
                  </span>
                  <Clock className="size-4 text-warning" />
                </div>
                <p className="mt-2 font-mono text-2xl font-bold tabular-nums">
                  {formatDurationMs(stats.averageCompletionTimeMs)}
                </p>
                <p className="mt-1 font-mono text-xs text-muted-foreground">MM:SS per attempt</p>
              </CardContent>
            </Card>
          </div>

          {/* Per-Topic Breakdown */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg">Topic Breakdown</CardTitle>
              <CardDescription>
                Performance telemetry across every coding topic attempted.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {stats.topicBreakdown.length === 0 ? (
                <div className="flex flex-col items-center gap-2 px-6 py-10 text-center text-sm text-muted-foreground">
                  <Flame className="size-6 opacity-50" />
                  No topic activity recorded yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-y border-border bg-muted/60 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        <th scope="col" className="px-6 py-3">
                          Topic
                        </th>
                        <th scope="col" className="px-4 py-3 text-right">
                          Points
                        </th>
                        <th scope="col" className="px-4 py-3 text-right">
                          Attempts
                        </th>
                        <th scope="col" className="px-4 py-3 text-right">
                          Avg Score
                        </th>
                        <th scope="col" className="px-4 py-3 text-right">
                          Best Score
                        </th>
                        <th scope="col" className="px-6 py-3 text-right">
                          Accuracy
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {stats.topicBreakdown.map((topic) => (
                        <tr
                          key={topic.topicId}
                          className="transition-colors duration-100 hover:bg-muted/40"
                        >
                          <td className="px-6 py-3.5 font-medium text-foreground">
                            <div className="flex items-center gap-2.5">
                              <TopicEmblem slug={topic.topicSlug} />
                              <span>{topic.topicName}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono font-semibold tabular-nums">
                            {formatScore(topic.totalPointsEarned)}
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono text-muted-foreground tabular-nums">
                            {topic.attemptsCount}
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono tabular-nums">
                            {Math.round(topic.averageScore)} pts
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono tabular-nums">
                            {formatScore(topic.bestScore)}
                          </td>
                          <td className="px-6 py-4 text-right font-mono font-semibold text-pulse-live tabular-nums">
                            <div className="inline-flex items-center justify-end gap-2">
                              <span>{topic.accuracyPercent.toFixed(1)}%</span>
                              <span
                                aria-hidden="true"
                                className="hidden h-1.5 w-12 overflow-hidden rounded-full bg-muted sm:inline-block"
                              >
                                <span
                                  className="block h-full rounded-full bg-pulse-live"
                                  style={{
                                    width: `${Math.min(100, Math.max(0, topic.accuracyPercent))}%`,
                                  }}
                                />
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      ) : null}
    </motion.div>
  );
}
