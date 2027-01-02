"use client";

import Link from "next/link";
import { cn } from "cn";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import { Button, buttonVariants } from "@/components/ui/button";
import { EditorialIllustration } from "@/components/ui/editorial-illustration";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDelta, formatRank, formatScore, getInitials } from "@/lib/format";
import type { LeaderboardEntryDto } from "@/types/api";

interface LeaderboardTableProps {
  entries: LeaderboardEntryDto[];
  isLoading: boolean;
  isError: boolean;
  isTopicNotFound?: boolean;
  page: number;
  limit: number;
  totalPlayers: number;
  currentUserId?: string | null;
  highlightedUserId?: string | null;
  highlightedDelta?: number | null;
  rankMovements: Record<string, number>;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onResetToGlobal?: () => void;
}

export function LeaderboardTable({
  entries,
  isLoading,
  isError,
  isTopicNotFound = false,
  page,
  limit,
  totalPlayers,
  currentUserId,
  highlightedUserId,
  highlightedDelta,
  rankMovements,
  onPageChange,
  onRetry,
  onResetToGlobal,
}: LeaderboardTableProps) {
  const totalPages = Math.max(1, Math.ceil(totalPlayers / limit));
  const rangeLabel =
    entries.length > 0
      ? `Ranks ${formatRank(entries[0].rank)}–${formatRank(entries[entries.length - 1].rank)}`
      : `${totalPlayers.toLocaleString("en-US")} players`;

  return (
    <div className="overflow-hidden border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <h2 className="font-heading text-xl font-semibold text-foreground">Live Standings</h2>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">{rangeLabel}</span>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3 p-6">
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      ) : isTopicNotFound ? (
        <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
          <p className="font-heading text-base font-semibold text-foreground">Topic not found</p>
          <p className="text-sm text-muted-foreground">
            This coding topic does not exist or has been removed.
          </p>
          {onResetToGlobal && (
            <Button variant="outline" size="sm" onClick={onResetToGlobal}>
              View Global Leaderboard
            </Button>
          )}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
          <p className="text-sm font-medium text-destructive">
            Could not load live standings right now.
          </p>
          <Button variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
        </div>
      ) : entries.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 px-6 py-14 text-center">
          <EditorialIllustration variant="podium-empty" />
          <div className="space-y-1">
            <p className="font-heading text-base font-semibold text-foreground">
              {page > 1 && totalPlayers > 0
                ? "No players on this page"
                : totalPlayers > 0
                  ? "All ranked players are on the podium above"
                  : "No standings recorded for this window yet"}
            </p>
            <p className="text-sm text-muted-foreground">
              {page > 1 && totalPlayers > 0
                ? `There are ${totalPlayers.toLocaleString("en-US")} ranked players across ${totalPages} ${
                    totalPages === 1 ? "page" : "pages"
                  }.`
                : totalPlayers > 0
                  ? "More competitors will appear here as players submit quizzes."
                  : "Be the first competitor to complete a coding quiz and claim #01."}
            </p>
          </div>
          {page > 1 && totalPlayers > 0 ? (
            <Button variant="outline" size="sm" onClick={() => onPageChange(1)}>
              Back to Page 1
            </Button>
          ) : (
            totalPlayers === 0 && (
              <Link
                href="/quizzes"
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "mt-1 h-9 px-4 font-semibold",
                )}
              >
                Start a Quiz
              </Link>
            )
          )}
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-muted text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                  <th scope="col" className="w-28 px-6 py-3">
                    Rank
                  </th>
                  <th scope="col" className="px-6 py-3">
                    Player
                  </th>
                  <th scope="col" className="px-6 py-3 text-right">
                    Score
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {entries.map((entry) => {
                  const isCurrentUser =
                    Boolean(entry.isCurrentUser) ||
                    (Boolean(currentUserId) && entry.userId === currentUserId);
                  const isFlashing = highlightedUserId === entry.userId;
                  const isFourthPlace = entry.rank === 4;
                  const movement = rankMovements[entry.userId] ?? 0;

                  return (
                    <motion.tr
                      key={entry.userId}
                      layout="position"
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className={cn(
                        "transition-colors duration-300",
                        isFlashing
                          ? "bg-accent"
                          : isCurrentUser
                            ? "bg-accent/70"
                            : isFourthPlace
                              ? "bg-podium-bronze-tint/20 hover:bg-podium-bronze-tint/35 dark:bg-podium-bronze-tint/15 dark:hover:bg-podium-bronze-tint/25"
                              : "hover:bg-muted/60",
                      )}
                    >
                      <td
                        className={cn(
                          "px-6 py-3.5",
                          isCurrentUser
                            ? "border-l-2 border-l-primary"
                            : isFourthPlace && "border-l-2 border-l-podium-bronze/55",
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "font-mono text-sm font-semibold tabular-nums",
                              isCurrentUser ? "text-primary" : "text-foreground",
                            )}
                          >
                            {formatRank(entry.rank)}
                          </span>

                          {movement > 0 ? (
                            <motion.span
                              initial={{ scale: 0.75, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ type: "spring", stiffness: 520, damping: 24 }}
                              aria-label={`Up ${movement} ${movement === 1 ? "rank" : "ranks"}`}
                              className="bg-pulse-live px-1.5 py-0.5 font-mono text-[11px] font-medium text-pulse-lime-foreground tabular-nums"
                            >
                              ▲{movement}
                            </motion.span>
                          ) : movement < 0 ? (
                            <motion.span
                              initial={{ scale: 0.75, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ type: "spring", stiffness: 520, damping: 24 }}
                              aria-label={`Down ${Math.abs(movement)} ${
                                Math.abs(movement) === 1 ? "rank" : "ranks"
                              }`}
                              className="bg-destructive px-1.5 py-0.5 font-mono text-[11px] font-medium text-destructive-foreground tabular-nums"
                            >
                              ▼{Math.abs(movement)}
                            </motion.span>
                          ) : (
                            <span
                              aria-hidden="true"
                              className="font-mono text-xs text-muted-foreground/60"
                            >
                              —
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-3.5">
                        <Link
                          href={`/players/${encodeURIComponent(entry.username)}`}
                          className="group inline-flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-muted font-mono text-xs font-semibold text-foreground">
                            {getInitials(entry.displayName, entry.username)}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 truncate text-[15px] font-medium text-foreground transition-colors group-hover:text-primary">
                              <span className="truncate">{entry.displayName}</span>
                              {isCurrentUser && (
                                <span className="font-mono text-xs font-semibold text-primary">
                                  (You)
                                </span>
                              )}
                              {isFourthPlace && (
                                <span className="border border-podium-bronze/35 bg-podium-bronze-tint/40 px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.04em] text-muted-foreground uppercase">
                                  Next to Podium
                                </span>
                              )}
                            </div>
                            <div className="truncate font-mono text-xs text-muted-foreground">
                              @{entry.username}
                            </div>
                          </div>
                        </Link>
                      </td>

                      <td className="px-6 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          {isFlashing && highlightedDelta && highlightedDelta > 0 && (
                            <motion.span
                              initial={{ scale: 0.8, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ type: "spring", stiffness: 500, damping: 24 }}
                              className="bg-pulse-lime px-1.5 py-0.5 font-mono text-xs font-medium text-pulse-lime-foreground tabular-nums"
                            >
                              {formatDelta(highlightedDelta)}
                            </motion.span>
                          )}
                          <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
                            {formatScore(entry.score)}
                          </span>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-border px-6 py-3.5">
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              Page {page} of {totalPages} · {totalPlayers.toLocaleString("en-US")} total
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => onPageChange(Math.max(1, page - 1))}
              >
                <ChevronLeft className="size-4" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => onPageChange(Math.min(totalPages, page + 1))}
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
