"use client";

import { cn } from "cn";
import { Calendar, RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import { Skeleton } from "@/components/ui/skeleton";
import type { LeaderboardPeriod, TopicResponseDto } from "@/types/api";

const PERIOD_OPTIONS: Array<{ value: LeaderboardPeriod; label: string }> = [
  { value: "all_time", label: "All-Time" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

interface LeaderboardControlsProps {
  topics: TopicResponseDto[];
  topicsLoading: boolean;
  selectedTopic: string | null;
  period: LeaderboardPeriod;
  date: string;
  todayUtc: string;
  onSelectTopic: (slug: string | null) => void;
  onSelectPeriod: (period: LeaderboardPeriod) => void;
  onChangeDate: (date: string) => void;
}

export function LeaderboardControls({
  topics,
  topicsLoading,
  selectedTopic,
  period,
  date,
  todayUtc,
  onSelectTopic,
  onSelectPeriod,
  onChangeDate,
}: LeaderboardControlsProps) {
  const showDatePicker = period !== "all_time";
  const isHistoricalDate = showDatePicker && date !== todayUtc;

  return (
    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
      {/* Topic Filter Pills */}
      <div
        role="group"
        aria-label="Leaderboard topic scope"
        className="flex flex-wrap items-center gap-2"
      >
        <button
          type="button"
          aria-pressed={selectedTopic === null}
          onClick={() => onSelectTopic(null)}
          className={cn(
            "rounded-full px-4 py-1.5 text-sm font-semibold transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            selectedTopic === null
              ? "bg-primary text-primary-foreground"
              : "border border-border bg-card text-foreground hover:bg-muted",
          )}
        >
          Global
        </button>

        {topicsLoading ? (
          <>
            <Skeleton className="h-8 w-24 rounded-full" />
            <Skeleton className="h-8 w-28 rounded-full" />
            <Skeleton className="h-8 w-24 rounded-full" />
          </>
        ) : (
          topics.map((topic) => {
            const active = selectedTopic === topic.slug;
            return (
              <button
                key={topic.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectTopic(topic.slug)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-semibold transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-card text-foreground hover:bg-muted",
                )}
              >
                {topic.name}
              </button>
            );
          })
        )}
      </div>

      {/* Period Segmented Control + UTC Date Selector */}
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label="Leaderboard period"
          className="grid w-full grid-cols-4 items-center gap-1 border border-border bg-muted p-1 sm:inline-flex sm:w-auto"
        >
          {PERIOD_OPTIONS.map((option) => {
            const active = period === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectPeriod(option.value)}
                className={cn(
                  "relative px-2 py-1 text-center text-xs font-semibold transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3 sm:text-sm",
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="leaderboard-period-pill"
                    transition={{ type: "spring", stiffness: 520, damping: 38 }}
                    className="absolute inset-0 border border-border bg-card"
                  />
                )}
                <span className="relative z-10">{option.label}</span>
              </button>
            );
          })}
        </div>

        {showDatePicker && (
          <div className="flex items-center gap-1.5">
            <label className="relative inline-flex h-9 items-center gap-1.5 border border-border bg-card px-3 font-mono text-xs text-foreground">
              <Calendar className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <span className="sr-only">UTC reference date</span>
              <input
                type="date"
                value={date}
                max={todayUtc}
                onChange={(event) => {
                  if (event.target.value) {
                    onChangeDate(event.target.value);
                  }
                }}
                className="bg-transparent font-mono text-xs text-foreground outline-none"
              />
              <span className="text-[10px] font-semibold text-muted-foreground">UTC</span>
            </label>

            {isHistoricalDate && (
              <button
                type="button"
                onClick={() => onChangeDate(todayUtc)}
                title="Jump back to today (UTC)"
                className="inline-flex h-9 items-center gap-1 border border-border bg-card px-2.5 font-mono text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Today
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
