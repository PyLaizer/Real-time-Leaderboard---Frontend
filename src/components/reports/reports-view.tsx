"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { AlertCircle, Download, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { AmbientHeroSurface } from "@/components/ui/ambient-hero-surface";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api-client";
import { reportsApi } from "@/lib/api/reports";
import { topicsApi } from "@/lib/api/topics";
import {
  getDefaultReportRange,
  getUtcDateRangeDays,
  getUtcTodayDateString,
  isValidUtcDateString,
  shiftUtcDateString,
  validateReportDateRange,
} from "@/lib/date-range";
import { MyStatsPanel } from "./my-stats-panel";
import { TopPlayersTable } from "./top-players-table";
import { TopicsSummaryGrid } from "./topics-summary-grid";

type ReportTab = "top-players" | "topics" | "me";

const LIMIT_OPTIONS = [10, 25, 50, 100] as const;
const PRESET_DAYS = [7, 30, 90] as const;

function parseTab(raw: string | null): ReportTab {
  if (raw === "topics" || raw === "me" || raw === "top-players") {
    return raw;
  }
  return "top-players";
}

function parseLimit(raw: string | null): number {
  const num = Number(raw);
  if (Number.isInteger(num) && (LIMIT_OPTIONS as readonly number[]).includes(num)) {
    return num;
  }
  return 10;
}

export function ReportsView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const defaultRange = React.useMemo(() => getDefaultReportRange(7), []);

  const activeTab = parseTab(searchParams.get("tab"));
  const urlFrom = searchParams.get("from");
  const urlTo = searchParams.get("to");
  const from = urlFrom && isValidUtcDateString(urlFrom) ? urlFrom : defaultRange.from;
  const to = urlTo && isValidUtcDateString(urlTo) ? urlTo : defaultRange.to;
  const topic = searchParams.get("topic")?.trim() || undefined;
  const limit = parseLimit(searchParams.get("limit"));

  // Local input values let the user edit dates freely before committing a valid range.
  const [draftFrom, setDraftFrom] = React.useState(from);
  const [draftTo, setDraftTo] = React.useState(to);
  const [prevUrlRange, setPrevUrlRange] = React.useState(`${from}|${to}`);
  const [isExporting, setIsExporting] = React.useState(false);

  const currentUrlRange = `${from}|${to}`;
  if (currentUrlRange !== prevUrlRange) {
    setPrevUrlRange(currentUrlRange);
    setDraftFrom(from);
    setDraftTo(to);
  }

  const rangeValidationError = validateReportDateRange(draftFrom, draftTo);
  const effectiveValidationError = validateReportDateRange(from, to);
  const isQueryRangeValid = effectiveValidationError === null;
  const spanDays = getUtcDateRangeDays(from, to);
  const utcToday = getUtcTodayDateString();

  const updateParams = React.useCallback(
    (updates: Record<string, string | number | undefined>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === undefined || value === "") {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      }
      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const topicsQuery = useQuery({
    queryKey: ["topics"],
    queryFn: () => topicsApi.list(),
    staleTime: 5 * 60_000,
  });

  const topPlayersQuery = useQuery({
    queryKey: ["reports", "top-players", { from, to, topic: topic ?? null, limit }],
    queryFn: () => reportsApi.getTopPlayers({ from, to, topic, limit }),
    enabled: activeTab === "top-players" && isQueryRangeValid,
    staleTime: 30_000,
  });

  const topicsSummaryQuery = useQuery({
    queryKey: ["reports", "topics-summary", { from, to }],
    queryFn: () => reportsApi.getTopicsSummary({ from, to }),
    enabled: activeTab === "topics" && isQueryRangeValid,
    staleTime: 30_000,
  });

  const activeTopicName = React.useMemo(() => {
    if (!topic) return undefined;
    return topicsQuery.data?.find((t) => t.slug === topic)?.name ?? topic;
  }, [topic, topicsQuery.data]);

  function handlePresetSelect(days: 7 | 30 | 90) {
    const nextTo = getUtcTodayDateString();
    const nextFrom = shiftUtcDateString(nextTo, -(days - 1));
    setDraftFrom(nextFrom);
    setDraftTo(nextTo);
    updateParams({ from: nextFrom, to: nextTo });
  }

  function handleDateChange(kind: "from" | "to", value: string) {
    const nextFrom = kind === "from" ? value : draftFrom;
    const nextTo = kind === "to" ? value : draftTo;
    if (kind === "from") {
      setDraftFrom(value);
    } else {
      setDraftTo(value);
    }

    if (validateReportDateRange(nextFrom, nextTo) === null) {
      updateParams({ from: nextFrom, to: nextTo });
    }
  }

  async function handleExportCsv() {
    if (rangeValidationError) {
      toast.error(rangeValidationError);
      return;
    }

    setIsExporting(true);
    try {
      const csvText = await reportsApi.getTopPlayersCsv({
        from,
        to,
        topic,
        limit,
      });
      const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
      const objectUrl = URL.createObjectURL(blob);
      const safeTopic = topic ? topic.replace(/[^a-z0-9-]/gi, "_") : "";
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = `top-players-${from}-to-${to}${safeTopic ? `-${safeTopic}` : ""}.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      toast.success("CSV report exported.");
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Could not export CSV report. Please try again.";
      toast.error(message);
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* 1. Compact Editorial Header */}
      <AmbientHeroSurface className="p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="flex max-w-2xl flex-col gap-1.5">
            <span className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              Historical Analytics
            </span>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-[40px] sm:leading-[44px]">
              Reports &amp; Performance Telemetry
            </h1>
            <p className="text-[15px] leading-relaxed text-muted-foreground">
              Durable score history with custom UTC date windows, topic summaries, and formula-safe
              CSV exports.
            </p>
          </div>

          <div className="shrink-0 border border-border bg-muted px-4 py-2">
            <span className="font-mono text-xs tabular-nums text-foreground">
              {from} → {to} UTC
              {spanDays !== null && spanDays > 0
                ? ` · ${spanDays} ${spanDays === 1 ? "Day" : "Days"}`
                : ""}
            </span>
          </div>
        </div>
      </AmbientHeroSurface>

      {/* 2. Shared Date-Range & Export Control Bar */}
      {activeTab !== "me" && (
        <section
          aria-label="Report filters and export"
          className="flex flex-col gap-4 border border-border bg-card p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Left: Quick Presets + UTC Date Inputs */}
            <div className="flex flex-wrap items-center gap-3">
              <div
                role="group"
                aria-label="Quick date range"
                className="inline-flex gap-1 border border-border bg-muted p-1"
              >
                {PRESET_DAYS.map((days) => {
                  const isActive = to === utcToday && spanDays === days;
                  return (
                    <button
                      key={days}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handlePresetSelect(days)}
                      className={cn(
                        "px-3 py-1 text-xs font-semibold tracking-wider uppercase transition-colors duration-100",
                        isActive
                          ? "border border-border bg-card text-foreground"
                          : "border border-transparent text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {days}D
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-2 border border-border bg-background px-2.5 py-1.5">
                  <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    From
                  </span>
                  <input
                    type="date"
                    value={draftFrom}
                    onChange={(event) => handleDateChange("from", event.target.value)}
                    aria-label="Start date UTC"
                    className="bg-transparent font-mono text-xs tabular-nums text-foreground focus:outline-none"
                  />
                </label>

                <label className="inline-flex items-center gap-2 border border-border bg-background px-2.5 py-1.5">
                  <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    To
                  </span>
                  <input
                    type="date"
                    value={draftTo}
                    onChange={(event) => handleDateChange("to", event.target.value)}
                    aria-label="End date UTC"
                    className="bg-transparent font-mono text-xs tabular-nums text-foreground focus:outline-none"
                  />
                </label>

                <span className="border border-border bg-muted px-2 py-1.5 font-mono text-xs text-muted-foreground">
                  UTC
                </span>
              </div>
            </div>

            {/* Right: Limit Selector + Export CSV (Top Players tab) */}
            {activeTab === "top-players" && (
              <div className="flex items-center gap-2">
                <select
                  aria-label="Row limit"
                  value={limit}
                  onChange={(event) => updateParams({ limit: Number(event.target.value) })}
                  className="h-9 border border-border bg-background px-3 text-sm font-semibold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {LIMIT_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      Top {option}
                    </option>
                  ))}
                </select>

                <Button
                  type="button"
                  onClick={() => void handleExportCsv()}
                  disabled={isExporting || Boolean(rangeValidationError)}
                  className="h-9 gap-1.5 font-semibold"
                >
                  {isExporting ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Download className="size-4" aria-hidden="true" />
                  )}
                  Export CSV
                </Button>
              </div>
            )}
          </div>

          {rangeValidationError && (
            <div
              role="alert"
              className="flex items-center gap-2 border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
            >
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              <span>{rangeValidationError}</span>
            </div>
          )}

          {/* Topic Filter Pills (Top Players view) */}
          {activeTab === "top-players" && (
            <div
              role="group"
              aria-label="Filter by topic"
              className="flex flex-wrap items-center gap-2 border-t border-border pt-4"
            >
              <button
                type="button"
                aria-pressed={!topic}
                onClick={() => updateParams({ topic: undefined })}
                className={cn(
                  "rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors duration-100",
                  !topic
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                All Topics
              </button>

              {(topicsQuery.data ?? []).map((item) => {
                const selected = topic === item.slug;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateParams({ topic: item.slug })}
                    className={cn(
                      "rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors duration-100",
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 3. Segmented Report View Tabs */}
      <section aria-label="Report views">
        <div
          role="tablist"
          aria-label="Report sections"
          onKeyDown={(event) => {
            const tabOrder: readonly ReportTab[] = ["top-players", "topics", "me"];
            const currentIdx = tabOrder.indexOf(activeTab);
            if (event.key === "ArrowRight") {
              event.preventDefault();
              const nextTab = tabOrder[(currentIdx + 1) % tabOrder.length];
              updateParams({ tab: nextTab });
              document.getElementById(`reports-tab-${nextTab}`)?.focus();
            } else if (event.key === "ArrowLeft") {
              event.preventDefault();
              const prevTab = tabOrder[(currentIdx - 1 + tabOrder.length) % tabOrder.length];
              updateParams({ tab: prevTab });
              document.getElementById(`reports-tab-${prevTab}`)?.focus();
            }
          }}
          className="inline-flex flex-wrap gap-1 border border-border bg-muted p-1"
        >
          {(
            [
              { id: "top-players", label: "Top Players Report" },
              { id: "topics", label: "Topics Summary" },
              { id: "me", label: "My Stats" },
            ] as const
          ).map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`reports-tab-${tab.id}`}
                role="tab"
                type="button"
                tabIndex={selected ? 0 : -1}
                aria-selected={selected}
                aria-controls={`reports-panel-${tab.id}`}
                onClick={() => updateParams({ tab: tab.id })}
                className={cn(
                  "px-4 py-1.5 text-sm font-semibold transition-colors duration-100",
                  selected
                    ? "border border-border bg-card text-foreground"
                    : "border border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Active Report Panel */}
      <motion.div
        key={activeTab}
        id={`reports-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`reports-tab-${activeTab}`}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: "easeOut" }}
      >
        {activeTab === "top-players" && (
          <TopPlayersTable
            data={topPlayersQuery.data}
            isLoading={topPlayersQuery.isLoading}
            isFetching={topPlayersQuery.isFetching}
            isError={topPlayersQuery.isError}
            errorMessage={
              topPlayersQuery.error instanceof ApiError ? topPlayersQuery.error.message : undefined
            }
            onRetry={() => void topPlayersQuery.refetch()}
            from={from}
            to={to}
            topicName={activeTopicName}
            limit={limit}
          />
        )}

        {activeTab === "topics" && (
          <TopicsSummaryGrid
            data={topicsSummaryQuery.data}
            isLoading={topicsSummaryQuery.isLoading}
            isFetching={topicsSummaryQuery.isFetching}
            isError={topicsSummaryQuery.isError}
            errorMessage={
              topicsSummaryQuery.error instanceof ApiError
                ? topicsSummaryQuery.error.message
                : undefined
            }
            onRetry={() => void topicsSummaryQuery.refetch()}
            onSelectTopicReport={(topicSlug) =>
              updateParams({ tab: "top-players", topic: topicSlug })
            }
            from={from}
            to={to}
          />
        )}

        {activeTab === "me" && <MyStatsPanel />}
      </motion.div>
    </div>
  );
}
