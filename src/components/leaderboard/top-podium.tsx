"use client";

import Link from "next/link";
import { cn } from "cn";
import { Crown } from "lucide-react";
import { motion } from "motion/react";
import { formatRank, formatScore, getInitials } from "@/lib/format";
import type { LeaderboardEntryDto } from "@/types/api";

interface TopPodiumProps {
  entries: LeaderboardEntryDto[];
  currentUserId?: string | null;
  highlightedUserId?: string | null;
  lastScoreDelta?: number | null;
}

interface PodiumSlotConfig {
  rank: 1 | 2 | 3;
  orderClass: string;
  heightClass: string;
  paddingClass: string;
  topBarClass: string;
  tintClass: string;
  avatarSizeClass: string;
  delay: number;
}

// Stepped Olympic podium hierarchy (#1 Gold tallest center > #2 Silver medium left > #3 Bronze shortest right)
const PODIUM_SLOTS: PodiumSlotConfig[] = [
  {
    rank: 2,
    orderClass: "order-2 md:order-1",
    heightClass: "md:min-h-[184px]",
    paddingClass: "p-6",
    topBarClass: "bg-podium-silver",
    tintClass: "bg-podium-silver-tint",
    avatarSizeClass: "size-10 text-base",
    delay: 0.05,
  },
  {
    rank: 1,
    orderClass: "order-1 md:order-2",
    heightClass: "md:min-h-[224px]",
    paddingClass: "p-8",
    topBarClass: "bg-podium-gold",
    tintClass: "bg-podium-gold-tint",
    avatarSizeClass: "size-12 text-lg",
    delay: 0,
  },
  {
    rank: 3,
    orderClass: "order-3",
    heightClass: "md:min-h-[144px]",
    paddingClass: "p-4",
    topBarClass: "bg-podium-bronze",
    tintClass: "bg-podium-bronze-tint",
    avatarSizeClass: "size-10 text-base",
    delay: 0.1,
  },
];

export function TopPodium({
  entries,
  currentUserId,
  highlightedUserId,
  lastScoreDelta,
}: TopPodiumProps) {
  if (entries.length === 0) {
    return null;
  }

  const byRank = new Map<number, LeaderboardEntryDto>();
  for (const entry of entries.slice(0, 3)) {
    byRank.set(entry.rank, entry);
  }

  return (
    <section
      aria-label="Top 3 podium"
      className="dot-grid-bg grid grid-cols-1 items-end gap-6 border border-border/60 p-4 sm:p-6 md:grid-cols-3"
    >
      {PODIUM_SLOTS.map((slot) => {
        const entry = byRank.get(slot.rank);
        if (!entry) {
          return (
            <div
              key={slot.rank}
              className={cn(
                "hidden flex-col justify-between border border-dashed border-border bg-card/40 md:flex",
                slot.orderClass,
                slot.heightClass,
                slot.paddingClass,
              )}
            >
              <span className="font-mono text-xs text-muted-foreground">
                {formatRank(slot.rank)}
              </span>
              <span className="font-mono text-xs text-muted-foreground">Open podium spot</span>
            </div>
          );
        }

        const isCurrentUser =
          Boolean(entry.isCurrentUser) ||
          (Boolean(currentUserId) && entry.userId === currentUserId);
        const isFlashing = highlightedUserId === entry.userId;

        return (
          <motion.article
            key={entry.userId}
            layout
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: slot.delay, ease: "easeOut" }}
            className={cn(
              "group flex flex-col justify-between overflow-hidden border border-border bg-card transition-colors duration-300",
              slot.orderClass,
              slot.heightClass,
              isFlashing && "bg-accent",
              isCurrentUser && "ring-1 ring-primary",
            )}
          >
            {/* Flush 3px Metallic Top Accent Bar */}
            <div className={cn("h-[3px] w-full shrink-0", slot.topBarClass)} aria-hidden="true" />

            <Link
              href={`/players/${encodeURIComponent(entry.username)}`}
              className={cn(
                "flex flex-1 flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                slot.paddingClass,
              )}
            >
              <header className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center justify-center rounded-full font-heading font-bold text-foreground",
                      slot.tintClass,
                      slot.avatarSizeClass,
                    )}
                  >
                    {getInitials(entry.displayName, entry.username)}
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate font-heading text-lg leading-tight font-semibold text-foreground transition-colors group-hover:text-primary">
                      {entry.displayName}
                    </h3>
                    <p className="truncate font-mono text-xs text-muted-foreground">
                      @{entry.username}
                      {isCurrentUser && (
                        <span className="ml-1.5 font-sans font-semibold text-primary">(You)</span>
                      )}
                    </p>
                  </div>
                </div>

                <span
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 px-2 py-1 font-mono text-xs font-semibold text-foreground tabular-nums",
                    slot.tintClass,
                  )}
                >
                  {slot.rank === 1 && (
                    <Crown className="size-3.5 text-podium-gold" aria-hidden="true" />
                  )}
                  {formatRank(entry.rank)}
                </span>
              </header>

              <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                <span className="font-mono text-xl font-bold text-foreground tabular-nums">
                  {formatScore(entry.score)}
                </span>

                {isFlashing && lastScoreDelta && lastScoreDelta > 0 ? (
                  <span className="bg-pulse-lime px-2 py-0.5 font-mono text-xs font-semibold text-pulse-lime-foreground tabular-nums">
                    +{lastScoreDelta.toLocaleString("en-US")} pts
                  </span>
                ) : (
                  <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
                    {slot.rank === 1 ? "Leader" : slot.rank === 2 ? "Runner-Up" : "3rd Place"}
                  </span>
                )}
              </div>
            </Link>
          </motion.article>
        );
      })}
    </section>
  );
}
