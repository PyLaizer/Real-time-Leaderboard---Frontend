"use client";

import Link from "next/link";
import { AlertCircle, ArrowRight, BarChart3, RefreshCw, Trophy } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatUtcRangeHeading } from "@/lib/date-range";
import { formatDelta, formatScore, getInitials } from "@/lib/format";
import type { TopicsSummaryReportResponseDto } from "@/types/api";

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
  const topics = data?.topics ?? [];
  const maxAttempts = topics.reduce((max, item) => Math.max(max, item.attemptsCount), 0);
  const rangeLabel = formatUtcRangeHeading(from, to);

  return (
    <section aria-label="Topics Summary Report" className="flex flex-col gap-4">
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
        <div className="flex flex-col items-center justify-center gap-3 border border-border bg-card px-6 py-16 text-center">
          <BarChart3 className="size-8 text-muted-foreground" aria-hidden="true" />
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
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {topics.map((topic) => {
            const shareWidth =
              maxAttempts > 0
                ? Math.max(6, Math.round((topic.attemptsCount / maxAttempts) * 100))
                : 0;

            return (
              <article
                key={topic.topicId}
                className="flex flex-col justify-between gap-5 border border-border bg-card p-6 transition-colors duration-100 hover:border-foreground/30"
              >
                <div className="flex flex-col gap-4">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <h3 className="font-heading text-lg font-semibold text-foreground">
                        {topic.topicName}
                      </h3>
                      <span className="font-mono text-xs text-muted-foreground">
                        /{topic.topicSlug}
                      </span>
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
                        className="h-full rounded-full bg-pulse-live transition-all duration-300"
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
                      className="group inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Avatar className="size-6 border border-border">
                        <AvatarFallback className="bg-podium-gold-tint font-mono text-[10px] font-semibold text-foreground">
                          {getInitials(topic.topPlayer.displayName, topic.topPlayer.username)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs font-semibold text-foreground group-hover:text-primary group-hover:underline">
                        @{topic.topPlayer.username}
                      </span>
                      <span className="font-mono text-xs font-semibold tabular-nums text-primary">
                        {formatDelta(topic.topPlayer.totalPointsGained)}
                      </span>
                    </Link>
                  ) : (
                    <span className="font-mono text-xs text-muted-foreground">No leader yet</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
