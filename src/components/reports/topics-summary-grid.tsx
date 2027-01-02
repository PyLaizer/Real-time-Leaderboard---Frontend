"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "cn";
import { AlertCircle, ArrowRight, BarChart3, RefreshCw, Trophy } from "lucide-react";
import { motion } from "motion/react";
import { getTopicTheme, TopicEmblem } from "@/components/quizzes/topic-emblem";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EditorialIllustration } from "@/components/ui/editorial-illustration";
import { Skeleton } from "@/components/ui/skeleton";
import { formatUtcRangeHeading } from "@/lib/date-range";
import { formatDelta, formatScore, getInitials } from "@/lib/format";
import type { TopicsSummaryReportResponseDto } from "@/types/api";

type ChartMetric = "attempts" | "points" | "players";

const CHART_METRICS: readonly { id: ChartMetric; label: string }[] = [
  { id: "attempts", label: "Attempts" },
  { id: "points", label: "Points" },
  { id: "players", label: "Players" },
];

interface TopicsSummaryGridProps {
  data?: TopicsSummaryReportResponseDto;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry: () => void;
  onSelectTopicReport: (topicSlug: string) => void;
  from: string;
  to: string;
}

export function TopicsSummaryGrid({
  data,
  isLoading,
  isFetching,
  isError,
  errorMessage,
  onRetry,
  onSelectTopicReport,
  from,
  to,
}: TopicsSummaryGridProps) {
  const [chartMetric, setChartMetric] = React.useState<ChartMetric>("attempts");
  const topics = data?.topics ?? [];
  const maxAttempts = topics.reduce((max, item) => Math.max(max, item.attemptsCount), 0);
  const rangeLabel = formatUtcRangeHeading(from, to);

  const getMetricValue = (item: TopicsSummaryReportResponseDto["topics"][number]): number => {
    if (chartMetric === "points") return item.totalPointsAwarded;
    if (chartMetric === "players") return item.uniquePlayersCount;
    return item.attemptsCount;
  };

  const maxChartValue = topics.reduce((max, item) => Math.max(max, getMetricValue(item)), 0);

  return (
    <section aria-label="Topics Summary Report" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-card px-6 py-4">
        <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
          Topics Summary · {rangeLabel}
        </h2>
        <div className="flex items-center gap-2">
          {isFetching && !isLoading && (
            <span className="font-mono text-xs text-muted-foreground">Updating…</span>
          )}
          <span className="border border-border bg-muted px-2.5 py-1 font-mono text-xs tabular-nums text-foreground">
            {isLoading
              ? "Loading topics…"
              : `${topics.length} ${topics.length === 1 ? "topic" : "topics"}`}
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="space-y-4 border border-border bg-card p-6">
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-36" />
                <Skeleton className="h-5 w-20" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center gap-3 border border-border bg-card px-6 py-14 text-center">
          <AlertCircle className="size-8 text-destructive" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-heading text-base font-semibold text-foreground">
              Could not load Topics Summary
            </p>
            <p className="max-w-md text-sm text-muted-foreground">
              {errorMessage || "Please check your date range or try again."}
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={onRetry} className="gap-1.5">
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Retry
          </Button>
        </div>
      ) : topics.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 border border-border bg-card px-6 py-16 text-center">
          <EditorialIllustration variant="reports-empty" />
          <div className="space-y-1">
            <p className="font-heading text-base font-semibold text-foreground">
              No topic activity in this window
            </p>
            <p className="max-w-md text-sm text-muted-foreground">
              Try widening your UTC date range to inspect per-topic attempt volume and top
              performers.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Color-Coded Visual Comparison Bar Chart */}
          <div className="flex flex-col gap-4 border border-border bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <BarChart3 className="size-4 text-primary" aria-hidden="true" />
                <h3 className="font-heading text-base font-semibold text-foreground">
                  Topic Activity Comparison
                </h3>
              </div>

              <div
                role="group"
                aria-label="Comparison chart metric"
                className="inline-flex gap-1 border border-border bg-muted p-1"
              >
                {CHART_METRICS.map((metric) => {
                  const active = chartMetric === metric.id;
                  return (
                    <button
                      key={metric.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setChartMetric(metric.id)}
                      className={cn(
                        "px-2.5 py-1 text-xs font-semibold transition-colors duration-100",
                        active
                          ? "border border-border bg-card text-foreground"
                          : "border border-transparent text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {metric.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {topics.map((topic, idx) => {
                const value = getMetricValue(topic);
                const widthPercent =
                  maxChartValue > 0 ? Math.max(4, Math.round((value / maxChartValue) * 100)) : 0;
                const theme = getTopicTheme(topic.topicSlug);

                return (
                  <div key={topic.topicId} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex min-w-0 items-center gap-2">
                        <TopicEmblem slug={topic.topicSlug} className="size-6" />
                        <span className="truncate font-semibold text-foreground">
                          {topic.topicName}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono font-semibold text-foreground tabular-nums">
                        {value.toLocaleString("en-US")}{" "}
                        <span className="font-normal text-muted-foreground">
                          {chartMetric === "points"
                            ? "pts"
                            : chartMetric === "players"
                              ? value === 1
                                ? "player"
                                : "players"
                              : value === 1
                                ? "attempt"
                                : "attempts"}
                        </span>
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden bg-muted" aria-hidden="true">
                      <motion.div
                        key={`${topic.topicId}-${chartMetric}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${value > 0 ? widthPercent : 0}%` }}
                        transition={{
                          duration: 0.45,
                          delay: Math.min(idx * 0.05, 0.25),
                          ease: [0.2, 0, 0, 1],
                        }}
                        className={cn("h-full", theme.barClass)}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Topic Telemetry Cards Grid */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {topics.map((topic, index) => {
              const shareWidth =
                maxAttempts > 0
                  ? Math.max(6, Math.round((topic.attemptsCount / maxAttempts) * 100))
                  : 0;
              const theme = getTopicTheme(topic.topicSlug);

              return (
                <motion.article
                  key={topic.topicId}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -2 }}
                  transition={{
                    duration: 0.2,
                    delay: Math.min(index * 0.04, 0.2),
                    ease: "easeOut",
                    y: { type: "spring", stiffness: 420, damping: 28 },
                  }}
                  className={cn(
                    "group flex flex-col justify-between overflow-hidden border border-border bg-card transition-[border-color,box-shadow] duration-150 hover:shadow-md",
                    theme.hoverBorderClass,
                  )}
                >
                  <div
                    className={cn("h-[3px] w-full shrink-0", theme.barClass)}
                    aria-hidden="true"
                  />

                  <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                    <div className="flex flex-col gap-4">
                      {/* Card Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <TopicEmblem slug={topic.topicSlug} />
                          <div className="flex flex-col gap-0.5">
                            <h3 className="font-heading text-lg font-semibold text-foreground">
                              {topic.topicName}
                            </h3>
                            <span className="font-mono text-xs text-muted-foreground">
                              /{topic.topicSlug}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectTopicReport(topic.topicSlug)}
                          className="inline-flex items-center gap-1 border border-border bg-background px-2.5 py-1 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          Top Players
                          <ArrowRight className="size-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      {/* Activity Share Bar */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                          <span>Window Activity Share</span>
                          <span className="font-mono tabular-nums text-foreground">
                            {topic.attemptsCount.toLocaleString("en-US")} attempts
                          </span>
                        </div>
                        <div
                          className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
                          aria-hidden="true"
                        >
                          <div
                            className={cn(
                              "h-full rounded-full transition-all duration-300",
                              theme.barClass,
                            )}
                            style={{ width: `${topic.attemptsCount > 0 ? shareWidth : 0}%` }}
                          />
                        </div>
                      </div>

                      {/* 4 KPI Cells */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="border border-border bg-background p-3">
                          <span className="block text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                            Unique Players
                          </span>
                          <span className="mt-1 block font-mono text-lg font-bold tabular-nums text-foreground">
                            {topic.uniquePlayersCount.toLocaleString("en-US")}
                          </span>
                        </div>

                        <div className="border border-border bg-background p-3">
                          <span className="block text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                            Points Awarded
                          </span>
                          <span className="mt-1 block font-mono text-lg font-bold tabular-nums text-primary">
                            {topic.totalPointsAwarded.toLocaleString("en-US")}
                          </span>
                        </div>

                        <div className="border border-border bg-background p-3">
                          <span className="block text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                            Average Score
                          </span>
                          <span className="mt-1 block font-mono text-sm font-semibold tabular-nums text-foreground">
                            {formatScore(Math.round(topic.averageScore))}
                          </span>
                        </div>

                        <div className="border border-border bg-background p-3">
                          <span className="block text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                            Total Attempts
                          </span>
                          <span className="mt-1 block font-mono text-sm font-semibold tabular-nums text-foreground">
                            {topic.attemptsCount.toLocaleString("en-US")}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Top Player Footer */}
                    <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        <Trophy className="size-3.5 text-podium-gold" aria-hidden="true" />
                        Top Performer
                      </span>

                      {topic.topPlayer ? (
                        <Link
                          href={`/players/${encodeURIComponent(topic.topPlayer.username)}`}
                          className="group/link inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Avatar className="size-6 border border-border">
                            <AvatarFallback className="bg-podium-gold-tint font-mono text-[10px] font-semibold text-foreground">
                              {getInitials(topic.topPlayer.displayName, topic.topPlayer.username)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs font-semibold text-foreground group-hover/link:text-primary group-hover/link:underline">
                            @{topic.topPlayer.username}
                          </span>
                          <span className="font-mono text-xs font-semibold tabular-nums text-primary">
                            {formatDelta(topic.topPlayer.totalPointsGained)}
                          </span>
                        </Link>
                      ) : (
                        <span className="font-mono text-xs text-muted-foreground">
                          No leader yet
                        </span>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
