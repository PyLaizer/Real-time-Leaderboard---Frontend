"use client";

import Link from "next/link";
import { cn } from "cn";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EditorialIllustration } from "@/components/ui/editorial-illustration";
import { Skeleton } from "@/components/ui/skeleton";
import { formatUtcRangeHeading } from "@/lib/date-range";
import { formatDateTime, formatDelta, formatRank, formatScore, getInitials } from "@/lib/format";
import type { TopPlayersReportResponseDto } from "@/types/api";

interface TopPlayersTableProps {
  data?: TopPlayersReportResponseDto;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry: () => void;
  from: string;
  to: string;
  topicName?: string;
  limit: number;
}

function getRankBadgeClass(rank: number): string {
  if (rank === 1) {
    return "bg-podium-gold-tint text-podium-gold border-podium-gold/30";
  }
  if (rank === 2) {
    return "bg-podium-silver-tint text-podium-silver border-podium-silver/30";
  }
  if (rank === 3) {
    return "bg-podium-bronze-tint text-podium-bronze border-podium-bronze/30";
  }
  return "bg-muted text-muted-foreground border-border";
}

function getAvatarTintClass(rank: number): string {
  if (rank === 1) {
    return "bg-podium-gold-tint text-foreground";
  }
  if (rank === 2) {
    return "bg-podium-silver-tint text-foreground";
  }
  if (rank === 3) {
    return "bg-podium-bronze-tint text-foreground";
  }
  return "bg-muted text-foreground";
}

export function TopPlayersTable({
  data,
  isLoading,
  isFetching,
  isError,
  errorMessage,
  onRetry,
  from,
  to,
  topicName,
  limit,
}: TopPlayersTableProps) {
  const entries = data?.entries ?? [];
  const rangeLabel = formatUtcRangeHeading(from, to);

  return (
    <section
      aria-label="Top Players Report"
      className="overflow-hidden border border-border bg-card"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
            Top Players · {rangeLabel}
          </h2>
          {topicName && (
            <span className="border border-primary/30 bg-accent px-2 py-0.5 font-mono text-xs text-primary">
              {topicName}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isFetching && !isLoading && (
            <span className="font-mono text-xs text-muted-foreground">Updating…</span>
          )}
          <span className="border border-border bg-muted px-2.5 py-1 font-mono text-xs tabular-nums text-foreground">
            {isLoading
              ? `Limit ${limit}`
              : `Showing ${entries.length} ${entries.length === 1 ? "player" : "players"} · Limit ${limit}`}
          </span>
        </div>
      </header>

      {isLoading ? (
        <div className="divide-y divide-border p-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="flex items-center justify-between gap-4 py-3">
              <div className="flex items-center gap-3">
                <Skeleton className="h-6 w-10" />
                <Skeleton className="size-8 rounded-full" />
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
              <div className="flex items-center gap-6">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="hidden h-4 w-16 sm:block" />
                <Skeleton className="hidden h-4 w-24 md:block" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
          <AlertCircle className="size-8 text-destructive" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-heading text-base font-semibold text-foreground">
              Could not load Top Players report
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
      ) : entries.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 px-6 py-16 text-center">
          <EditorialIllustration variant="reports-empty" />
          <div className="space-y-1">
            <p className="font-heading text-base font-semibold text-foreground">
              No submissions in this UTC window
            </p>
            <p className="max-w-md text-sm text-muted-foreground">
              Try expanding your date range (30D or 90D) or clearing the topic filter to view
              historical player rankings.
            </p>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-muted/60">
                <th className="px-4 py-3 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase sm:px-6">
                  Rank
                </th>
                <th className="px-3 py-3 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Player
                </th>
                <th className="px-3 py-3 text-right text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Points Gained
                </th>
                <th className="px-3 py-3 text-right text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Attempts
                </th>
                <th className="px-3 py-3 text-right text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Avg Score
                </th>
                <th className="px-3 py-3 text-right text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Accuracy
                </th>
                <th className="px-3 py-3 text-right text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Best Score
                </th>
                <th className="px-4 py-3 text-right text-[11px] font-semibold tracking-wider text-muted-foreground uppercase sm:px-6">
                  Last Active
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {entries.map((entry) => {
                const clampedAccuracy = Math.max(0, Math.min(100, entry.averageAccuracy));
                return (
                  <tr
                    key={entry.userId}
                    className="transition-colors duration-100 hover:bg-muted/50"
                  >
                    <td className="px-4 py-4 sm:px-6">
                      <span
                        className={cn(
                          "inline-flex items-center border px-2 py-0.5 font-mono text-xs font-medium tabular-nums",
                          getRankBadgeClass(entry.rank),
                        )}
                      >
                        {formatRank(entry.rank)}
                      </span>
                    </td>

                    <td className="px-3 py-4">
                      <Link
                        href={`/players/${encodeURIComponent(entry.username)}`}
                        className="group inline-flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Avatar className="size-8 border border-border">
                          <AvatarFallback
                            className={cn(
                              "font-mono text-xs font-semibold",
                              getAvatarTintClass(entry.rank),
                            )}
                          >
                            {getInitials(entry.displayName, entry.username)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-foreground group-hover:text-primary group-hover:underline">
                            {entry.displayName}
                          </span>
                          <span className="font-mono text-xs text-muted-foreground">
                            @{entry.username}
                          </span>
                        </div>
                      </Link>
                    </td>

                    <td className="px-3 py-4 text-right">
                      <span className="font-mono text-sm font-semibold tabular-nums text-primary">
                        {formatDelta(entry.totalPointsGained)}
                      </span>
                    </td>

                    <td className="px-3 py-4 text-right">
                      <span className="font-mono text-xs tabular-nums text-muted-foreground">
                        {entry.attemptsCount.toLocaleString("en-US")}
                      </span>
                    </td>

                    <td className="px-3 py-4 text-right">
                      <span className="font-mono text-xs tabular-nums text-foreground">
                        {formatScore(Math.round(entry.averageScore))}
                      </span>
                    </td>

                    <td className="px-3 py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-2.5">
                        <div
                          className="h-1.5 w-12 overflow-hidden rounded-full bg-muted"
                          aria-hidden="true"
                        >
                          <div
                            className="h-full rounded-full bg-pulse-live"
                            style={{ width: `${clampedAccuracy}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs tabular-nums text-foreground dark:text-pulse-live">
                          {entry.averageAccuracy.toFixed(1)}%
                        </span>
                      </div>
                    </td>

                    <td className="px-3 py-4 text-right">
                      <span className="font-mono text-xs tabular-nums text-foreground">
                        {formatScore(entry.bestScore)}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-right sm:px-6">
                      <span className="font-mono text-xs tabular-nums text-muted-foreground">
                        {formatDateTime(entry.lastSubmittedAt)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
