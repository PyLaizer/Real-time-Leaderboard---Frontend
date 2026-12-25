"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api-client";
import { leaderboardsApi } from "@/lib/api/leaderboards";
import { topicsApi } from "@/lib/api/topics";
import { useAuth } from "@/providers/auth-provider";
import { useSocket } from "@/providers/socket-provider";
import type { LeaderboardPageResponseDto, LeaderboardPeriod } from "@/types/api";
import { ArenaHero, type LiveActivityEvent } from "./arena-hero";
import { AroundMeCard } from "./around-me-card";
import { LeaderboardControls } from "./leaderboard-controls";
import { LeaderboardTable } from "./leaderboard-table";
import { TopPodium } from "./top-podium";

const PAGE_LIMIT = 20;
const VALID_PERIODS = new Set<LeaderboardPeriod>(["all_time", "daily", "weekly", "monthly"]);
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function getTodayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

function parsePeriod(raw: string | null): LeaderboardPeriod {
  if (raw && VALID_PERIODS.has(raw as LeaderboardPeriod)) {
    return raw as LeaderboardPeriod;
  }
  return "all_time";
}

function parseDate(raw: string | null, fallback: string): string {
  if (raw && ISO_DATE_RE.test(raw)) {
    return raw;
  }
  return fallback;
}

function parsePage(raw: string | null): number {
  const parsed = Number.parseInt(raw ?? "1", 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
}

function formatScopeName(scope: "global" | "topic", topicSlug: string | null): string {
  if (scope === "topic" && topicSlug) {
    return topicSlug
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
  }
  return "Global";
}

export function LeaderboardDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isInitializing } = useAuth();
  const { subscribeLeaderboard, onLeaderboardUpdated } = useSocket();

  const [todayUtc, setTodayUtc] = React.useState(() => getTodayUtc());
  const leaderboardSectionRef = React.useRef<HTMLElement | null>(null);
  const flashTimerRef = React.useRef<number | null>(null);
  const lastUpdatedAtRef = React.useRef<Map<string, string>>(new Map());

  React.useEffect(() => {
    const syncUtcDate = () => {
      const current = getTodayUtc();
      setTodayUtc((prev) => (prev === current ? prev : current));
    };
    const interval = window.setInterval(syncUtcDate, 60_000);
    window.addEventListener("visibilitychange", syncUtcDate);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("visibilitychange", syncUtcDate);
    };
  }, []);

  const selectedTopic = searchParams.get("topic")?.trim() || null;
  const period = parsePeriod(searchParams.get("period"));
  const date = parseDate(searchParams.get("date"), todayUtc);
  const page = parsePage(searchParams.get("page"));

  const [liveEvents, setLiveEvents] = React.useState<LiveActivityEvent[]>([]);
  const [flashState, setFlashState] = React.useState<{
    userId: string;
    scoreDelta: number;
  } | null>(null);
  const [rankMovements, setRankMovements] = React.useState<Record<string, number>>({});

  const isLiveWindow = period === "all_time" || date === todayUtc;
  const queryDate = period === "all_time" ? undefined : date;

  const updateQueryParams = React.useCallback(
    (updates: {
      topic?: string | null;
      period?: LeaderboardPeriod;
      date?: string;
      page?: number;
    }) => {
      const nextTopic = updates.topic !== undefined ? updates.topic : selectedTopic;
      const nextPeriod = updates.period !== undefined ? updates.period : period;
      const nextDate = updates.date !== undefined ? updates.date : date;
      const nextPage = updates.page !== undefined ? updates.page : page;

      const params = new URLSearchParams();
      if (nextTopic) {
        params.set("topic", nextTopic);
      }
      if (nextPeriod !== "all_time") {
        params.set("period", nextPeriod);
        if (nextDate && nextDate !== todayUtc) {
          params.set("date", nextDate);
        }
      }
      if (nextPage > 1) {
        params.set("page", String(nextPage));
      }

      const qs = params.toString();
      router.replace(qs ? `/?${qs}` : "/", { scroll: false });
    },
    [selectedTopic, period, date, page, todayUtc, router],
  );

  // Topics catalog
  const topicsQuery = useQuery({
    queryKey: ["topics"],
    queryFn: () => topicsApi.list(),
    staleTime: 60_000,
  });

  const isKnownInvalidTopic =
    selectedTopic !== null &&
    topicsQuery.isSuccess &&
    !topicsQuery.data.some((topic) => topic.slug === selectedTopic);

  // Active Leaderboard query
  const leaderboardQueryKey = React.useMemo(
    () => [
      "leaderboard",
      selectedTopic ? "topic" : "global",
      selectedTopic ?? "all",
      period,
      queryDate ?? "current",
      page,
      PAGE_LIMIT,
    ],
    [selectedTopic, period, queryDate, page],
  );

  const leaderboardQuery = useQuery({
    queryKey: leaderboardQueryKey,
    queryFn: () =>
      selectedTopic
        ? leaderboardsApi.getByTopic(selectedTopic, {
            period,
            date: queryDate,
            page,
            limit: PAGE_LIMIT,
          })
        : leaderboardsApi.getGlobal({
            period,
            date: queryDate,
            page,
            limit: PAGE_LIMIT,
          }),
    enabled: !isKnownInvalidTopic,
  });

  const isTopicNotFound =
    isKnownInvalidTopic ||
    (selectedTopic !== null &&
      leaderboardQuery.error instanceof ApiError &&
      leaderboardQuery.error.statusCode === 404);

  // Personal Rank & Around Me query (authenticated only)
  const myRankQuery = useQuery({
    queryKey: ["me", "rank", selectedTopic ?? "global", period, queryDate ?? "current"],
    queryFn: () =>
      leaderboardsApi.getMyRank({
        period,
        date: queryDate,
        topic: selectedTopic ?? undefined,
        radius: 5,
      }),
    enabled: isAuthenticated && !isTopicNotFound,
  });

  // Subscribe to the active Socket.IO room for live updates
  React.useEffect(() => {
    if (!isLiveWindow || isTopicNotFound) {
      return;
    }
    return subscribeLeaderboard(
      selectedTopic
        ? { scope: "topic", period, topicSlug: selectedTopic }
        : { scope: "global", period },
    );
  }, [isLiveWindow, isTopicNotFound, period, selectedTopic, subscribeLeaderboard]);

  // Listen for live leaderboard.updated events
  React.useEffect(() => {
    return onLeaderboardUpdated((payload) => {
      const eventId = `${payload.updatedAt}:${payload.trigger.userId}:${payload.scope}:${payload.topicSlug ?? "global"}:${payload.period}`;
      setLiveEvents((prev) => {
        if (prev.some((item) => item.id === eventId)) {
          return prev;
        }
        const nextEvent: LiveActivityEvent = {
          id: eventId,
          username: payload.trigger.username,
          displayName: payload.trigger.displayName,
          scoreDelta: payload.trigger.scoreDelta,
          newRank: payload.trigger.newRank,
          scopeLabel: formatScopeName(payload.scope, payload.topicSlug),
          updatedAt: payload.updatedAt,
        };
        return [nextEvent, ...prev].slice(0, 10);
      });

      const matchesActiveScope =
        (selectedTopic === null && payload.scope === "global") ||
        (selectedTopic !== null &&
          payload.scope === "topic" &&
          payload.topicSlug === selectedTopic);
      const matchesActivePeriod = payload.period === period;

      if (!matchesActiveScope || !matchesActivePeriod || !isLiveWindow) {
        return;
      }

      // Guard against out-of-order socket deliveries overwriting newer snapshots
      const roomKey = `${payload.scope}:${payload.topicSlug ?? "global"}:${payload.period}`;
      const prevTimestamp = lastUpdatedAtRef.current.get(roomKey);
      if (prevTimestamp && payload.updatedAt < prevTimestamp) {
        return;
      }
      lastUpdatedAtRef.current.set(roomKey, payload.updatedAt);

      // Compute rank movements from previous cached snapshot + trigger delta
      const previousData =
        queryClient.getQueryData<LeaderboardPageResponseDto>(leaderboardQueryKey);

      const nextMovements: Record<string, number> = {};
      if (previousData) {
        const prevRanks = new Map(previousData.entries.map((e) => [e.userId, e.rank]));
        for (const entry of payload.entries) {
          const prevRank = prevRanks.get(entry.userId);
          if (prevRank !== undefined && prevRank !== entry.rank) {
            nextMovements[entry.userId] = prevRank - entry.rank;
          }
        }
      }
      if (
        payload.trigger.previousRank !== null &&
        payload.trigger.newRank !== null &&
        payload.trigger.previousRank !== payload.trigger.newRank
      ) {
        nextMovements[payload.trigger.userId] =
          payload.trigger.previousRank - payload.trigger.newRank;
      }
      setRankMovements(nextMovements);

      // Flash updated player row + show +delta pill briefly
      setFlashState({
        userId: payload.trigger.userId,
        scoreDelta: payload.trigger.scoreDelta,
      });
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
      flashTimerRef.current = window.setTimeout(() => {
        setFlashState(null);
        flashTimerRef.current = null;
      }, 2800);

      // Patch page-1 cache directly with fresh Top-20 snapshot; refetch if on page 2+
      if (page === 1) {
        queryClient.setQueryData<LeaderboardPageResponseDto>(leaderboardQueryKey, (existing) => {
          if (!existing) {
            return {
              scope: payload.scope,
              topicSlug: payload.topicSlug,
              period: payload.period,
              leaderboardKey: `${payload.scope}:${payload.topicSlug ?? "global"}:${payload.period}`,
              totalPlayers: payload.totalPlayers,
              page: 1,
              limit: PAGE_LIMIT,
              entries: payload.entries,
            };
          }
          return {
            ...existing,
            totalPlayers: payload.totalPlayers,
            entries: payload.entries,
          };
        });
      } else {
        void queryClient.invalidateQueries({ queryKey: leaderboardQueryKey });
      }

      if (isAuthenticated) {
        void queryClient.invalidateQueries({
          queryKey: ["me", "rank", selectedTopic ?? "global", period, queryDate ?? "current"],
        });
      }
    });
  }, [
    onLeaderboardUpdated,
    selectedTopic,
    period,
    isLiveWindow,
    page,
    leaderboardQueryKey,
    queryClient,
    isAuthenticated,
    queryDate,
  ]);

  React.useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  const allEntries = leaderboardQuery.data?.entries ?? [];
  const totalPlayers = leaderboardQuery.data?.totalPlayers ?? 0;
  const podiumEntries = page === 1 ? allEntries.slice(0, 3) : [];
  const tableEntries = page === 1 ? allEntries.slice(3) : allEntries;

  const handleBrowseTopics = React.useCallback(() => {
    leaderboardSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-8 sm:px-6 lg:px-8">
      {/* 1. Compact Editorial Hero + Live Rank Activity */}
      <ArenaHero
        totalPlayers={totalPlayers}
        topicsCount={topicsQuery.data?.length ?? 0}
        liveEvents={liveEvents}
        onBrowseTopics={handleBrowseTopics}
      />

      {/* 2. Leaderboard Controls + Podium + Two-Column Arena */}
      <section
        id="leaderboard"
        ref={leaderboardSectionRef}
        aria-label="Live leaderboard"
        className="flex scroll-mt-20 flex-col gap-6"
      >
        <LeaderboardControls
          topics={topicsQuery.data ?? []}
          topicsLoading={topicsQuery.isLoading}
          selectedTopic={selectedTopic}
          period={period}
          date={date}
          todayUtc={todayUtc}
          onSelectTopic={(slug) => {
            setRankMovements({});
            updateQueryParams({ topic: slug, page: 1 });
          }}
          onSelectPeriod={(nextPeriod) => {
            setRankMovements({});
            updateQueryParams({ period: nextPeriod, page: 1 });
          }}
          onChangeDate={(nextDate) => {
            setRankMovements({});
            updateQueryParams({ date: nextDate, page: 1 });
          }}
        />

        {/* 3. Stepped Olympic Top-3 Podium Showcase (Page 1 only) */}
        {page === 1 &&
          (leaderboardQuery.isLoading ? (
            <div className="grid grid-cols-1 items-end gap-6 md:grid-cols-3">
              <Skeleton className="order-2 h-[184px] md:order-1" />
              <Skeleton className="order-1 h-[224px] md:order-2" />
              <Skeleton className="order-3 h-[144px]" />
            </div>
          ) : (
            <TopPodium
              entries={podiumEntries}
              currentUserId={user?.id}
              highlightedUserId={flashState?.userId}
              lastScoreDelta={flashState?.scoreDelta}
            />
          ))}

        {/* 4. Main Two-Column Arena Grid (8 cols Standings / 4 cols Around Me) */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <LeaderboardTable
              entries={tableEntries}
              isLoading={leaderboardQuery.isLoading}
              isError={leaderboardQuery.isError}
              isTopicNotFound={isTopicNotFound}
              page={page}
              limit={PAGE_LIMIT}
              totalPlayers={totalPlayers}
              currentUserId={user?.id}
              highlightedUserId={flashState?.userId}
              highlightedDelta={flashState?.scoreDelta}
              rankMovements={rankMovements}
              onPageChange={(nextPage) => updateQueryParams({ page: nextPage })}
              onRetry={() => void leaderboardQuery.refetch()}
              onResetToGlobal={() => {
                setRankMovements({});
                updateQueryParams({ topic: null, page: 1 });
              }}
            />
          </div>

          <div className="lg:col-span-4">
            <AroundMeCard
              isAuthenticated={isAuthenticated}
              isInitializing={isInitializing}
              data={myRankQuery.data}
              isLoading={myRankQuery.isLoading}
              isError={myRankQuery.isError}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
