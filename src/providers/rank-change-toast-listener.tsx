"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { TrendingDown, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { formatDelta, formatRank } from "@/lib/format";
import { useSocket } from "@/providers/socket-provider";
import type { RankChangedPayload } from "@/types/socket";

const COALESCE_WINDOW_MS = 350;

function formatScopeLabel(scope: "global" | "topic", topicSlug: string | null): string {
  if (scope === "topic" && topicSlug) {
    return topicSlug
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
  }
  return "Global";
}

function formatPeriodLabel(period: string): string {
  switch (period) {
    case "daily":
      return "Daily";
    case "weekly":
      return "Weekly";
    case "monthly":
      return "Monthly";
    default:
      return "All-Time";
  }
}

function pickPrimaryEvent(batch: RankChangedPayload[]): RankChangedPayload {
  // Prefer Global All-Time, then any All-Time, then highest positive rank gain.
  const globalAllTime = batch.find((e) => e.scope === "global" && e.period === "all_time");
  if (globalAllTime) {
    return globalAllTime;
  }
  const anyAllTime = batch.find((e) => e.period === "all_time");
  if (anyAllTime) {
    return anyAllTime;
  }
  return batch.reduce((best, current) => {
    const bestGain = best.rankDelta ?? 0;
    const currentGain = current.rankDelta ?? 0;
    return currentGain > bestGain ? current : best;
  }, batch[0]);
}

export function RankChangeToastListener() {
  const { onRankChanged } = useSocket();
  const queryClient = useQueryClient();

  React.useEffect(() => {
    let batch: RankChangedPayload[] = [];
    let timerId: number | null = null;

    const flushBatch = () => {
      timerId = null;
      if (batch.length === 0) {
        return;
      }
      const events = batch;
      batch = [];

      const primary = pickPrimaryEvent(events);
      const movedUp = primary.rankDelta === null || primary.rankDelta > 0;
      const scopeLabel = formatScopeLabel(primary.scope, primary.topicSlug);
      const periodLabel = formatPeriodLabel(primary.period);
      const rankTransition =
        primary.previousRank !== null
          ? `${formatRank(primary.previousRank)} → ${formatRank(primary.newRank)}`
          : `Entered at ${formatRank(primary.newRank)}`;

      const extraCount = events.length - 1;
      const extraSuffix = extraCount > 0 ? ` (+${extraCount} more boards)` : "";
      const title = movedUp ? `Rank Up! ${rankTransition}` : `Rank Update: ${rankTransition}`;
      const description = `${formatDelta(primary.scoreDelta)} · ${scopeLabel} (${periodLabel})${extraSuffix}`;

      if (movedUp) {
        toast.success(title, {
          id: "rank-change-live",
          description,
          icon: <TrendingUp className="size-4 text-pulse-live" aria-hidden="true" />,
        });
      } else {
        toast.info(title, {
          id: "rank-change-live",
          description,
          icon: <TrendingDown className="size-4 text-muted-foreground" aria-hidden="true" />,
        });
      }

      void queryClient.invalidateQueries({ queryKey: ["me", "rank"] });
    };

    const unsubscribe = onRankChanged((payload) => {
      batch.push(payload);
      if (timerId === null) {
        timerId = window.setTimeout(flushBatch, COALESCE_WINDOW_MS);
      }
    });

    return () => {
      unsubscribe();
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, [onRankChanged, queryClient]);

  return null;
}
