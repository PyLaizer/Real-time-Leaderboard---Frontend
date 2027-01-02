"use client";

import Link from "next/link";
import { cn } from "cn";
import { Award, Crown, Medal } from "lucide-react";
import { motion } from "motion/react";
import { AmbientHeroSurface } from "@/components/ui/ambient-hero-surface";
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
  surfaceClass: string;
  borderClass: string;
  dividerClass: string;
  tintClass: string;
  watermarkClass: string;
  avatarSizeClass: string;
  pillBorderClass: string;
  pennantClass: string;
  pennantAriaLabel: string;
  delay: number;
}

// Stepped Olympic podium hierarchy (#1 Gold tallest center > #2 Silver medium left > #3 Bronze shortest right)
const PODIUM_SLOTS: PodiumSlotConfig[] = [
  {
    rank: 2,
    orderClass: "order-2 md:order-1",
    heightClass: "md:min-h-[192px]",
    paddingClass: "p-6",
    surfaceClass: "podium-silver-surface podium-shimmer podium-shimmer-silver",
    borderClass: "border-podium-silver",
    dividerClass: "border-podium-silver/40",
    tintClass: "bg-podium-silver-tint border-podium-silver",
    watermarkClass: "text-podium-silver opacity-15",
    avatarSizeClass: "size-10 text-base",
    pillBorderClass: "border-podium-silver",
    pennantClass: "podium-pennant-silver",
    pennantAriaLabel: "Rank 2 Runner-Up",
    delay: 0.06,
  },
  {
    rank: 1,
    orderClass: "order-1 md:order-2",
    heightClass: "md:min-h-[240px]",
    paddingClass: "p-6 sm:p-8",
    surfaceClass: "podium-gold-surface podium-shimmer podium-shimmer-gold",
    borderClass: "border-podium-gold",
    dividerClass: "border-podium-gold/40",
    tintClass: "bg-podium-gold-tint border-podium-gold",
    watermarkClass: "text-podium-gold opacity-20",
    avatarSizeClass: "size-12 text-lg",
    pillBorderClass: "border-podium-gold",
    pennantClass: "podium-pennant",
    pennantAriaLabel: "Rank 1 Champion",
    delay: 0,
  },
  {
    rank: 3,
    orderClass: "order-3",
    heightClass: "md:min-h-[152px]",
    paddingClass: "p-5",
    surfaceClass: "podium-bronze-surface podium-shimmer podium-shimmer-bronze",
    borderClass: "border-podium-bronze",
    dividerClass: "border-podium-bronze/40",
    tintClass: "bg-podium-bronze-tint border-podium-bronze",
    watermarkClass: "text-podium-bronze opacity-15",
    avatarSizeClass: "size-10 text-base",
    pillBorderClass: "border-podium-bronze",
    pennantClass: "podium-pennant-bronze",
    pennantAriaLabel: "Rank 3 Third Place",
    delay: 0.12,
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
    <AmbientHeroSurface aria-label="Top 3 podium" ambientGradient={false} className="p-4 sm:p-6">
      <div className="grid grid-cols-1 items-end gap-6 md:grid-cols-3">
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
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
              transition={{
                duration: 0.28,
                delay: slot.delay,
                ease: "easeOut",
                y: { type: "spring", stiffness: 420, damping: 28 },
              }}
              className={cn(
                "group relative flex flex-col justify-between overflow-hidden border transition-shadow duration-200 hover:shadow-md",
                slot.orderClass,
                slot.heightClass,
                slot.surfaceClass,
                slot.borderClass,
                isFlashing && "ring-2 ring-pulse-lime",
                isCurrentUser && !isFlashing && "ring-2 ring-primary",
              )}
            >
              {/* Top Podium Pennant for #1, #2, and #3 */}
              <div
                className={cn(
                  "absolute top-0 right-5 z-20 flex items-center gap-1.5 px-2.5 py-1 text-white",
                  slot.pennantClass,
                )}
                aria-label={slot.pennantAriaLabel}
              >
                {slot.rank === 1 ? (
                  <Crown className="size-3.5 text-[#FACC15]" aria-hidden="true" />
                ) : slot.rank === 2 ? (
                  <Medal className="size-3.5 text-[#E2E8F0]" aria-hidden="true" />
                ) : (
                  <Award className="size-3.5 text-[#FDBA74]" aria-hidden="true" />
                )}
                <span className="font-mono text-xs font-semibold tabular-nums">
                  {formatRank(entry.rank)}
                </span>
              </div>

              {/* Oversized Geometric Rank Watermark */}
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute right-4 bottom-2 origin-bottom-right scale-150 font-heading text-[44px] leading-none font-bold select-none",
                  slot.watermarkClass,
                )}
              >
                {slot.rank}
              </span>

              <Link
                href={`/players/${encodeURIComponent(entry.username)}`}
                className={cn(
                  "relative z-10 flex flex-1 flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                  slot.paddingClass,
                )}
              >
                <header className="flex items-center justify-between gap-3 pr-16">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={cn(
                        "inline-flex shrink-0 items-center justify-center rounded-full border-2 font-heading font-semibold text-foreground",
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
                </header>

                <div
                  className={cn(
                    "flex items-center justify-between gap-2 border-t pt-3",
                    slot.dividerClass,
                  )}
                >
                  <span className="font-mono text-xl font-bold text-foreground tabular-nums">
                    {formatScore(entry.score)}
                  </span>

                  {isFlashing && lastScoreDelta && lastScoreDelta > 0 ? (
                    <motion.span
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 500, damping: 24 }}
                      className="bg-pulse-lime px-2 py-0.5 font-mono text-xs font-semibold text-pulse-lime-foreground tabular-nums"
                    >
                      +{lastScoreDelta.toLocaleString("en-US")} pts
                    </motion.span>
                  ) : (
                    <span
                      className={cn(
                        "rounded-full border bg-card px-2.5 py-0.5 text-[11px] font-semibold text-foreground",
                        slot.pillBorderClass,
                      )}
                    >
                      {slot.rank === 1 ? "Leader" : slot.rank === 2 ? "Runner-Up" : "3rd Place"}
                    </span>
                  )}
                </div>
              </Link>
            </motion.article>
          );
        })}
      </div>
    </AmbientHeroSurface>
  );
}
