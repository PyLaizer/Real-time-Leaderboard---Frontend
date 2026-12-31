"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { AlertCircle, FolderOpen, Plus, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DifficultyBadge } from "@/components/ui/difficulty-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api-client";
import { quizzesApi } from "@/lib/api/quizzes";
import { formatDate, formatDurationMs } from "@/lib/format";
import type { AdminQuizStatus, Difficulty, TopicResponseDto } from "@/types/api";
import { QuizInspectorCard } from "./quiz-inspector-card";

const STATUS_OPTIONS: readonly { value: AdminQuizStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
];

const PAGE_LIMIT = 10;

interface ManageQuizzesPanelProps {
  topics: TopicResponseDto[];
  onSwitchToCreate: () => void;
}

export function ManageQuizzesPanel({ topics, onSwitchToCreate }: ManageQuizzesPanelProps) {
  const [status, setStatus] = React.useState<AdminQuizStatus>("all");
  const [topicFilter, setTopicFilter] = React.useState<string>("");
  const [difficultyFilter, setDifficultyFilter] = React.useState<Difficulty | "">("");
  const [page, setPage] = React.useState(1);
  const [selectedSlug, setSelectedSlug] = React.useState<string | null>(null);

  const listQuery = useQuery({
    queryKey: [
      "admin",
      "quizzes",
      "list",
      {
        status,
        topic: topicFilter || null,
        difficulty: difficultyFilter || null,
        page,
        limit: PAGE_LIMIT,
      },
    ],
    queryFn: () =>
      quizzesApi.listAdmin({
        status,
        topic: topicFilter || undefined,
        difficulty: difficultyFilter || undefined,
        page,
        limit: PAGE_LIMIT,
      }),
    staleTime: 20_000,
  });

  const items = listQuery.data?.items ?? [];
  const total = listQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  // Keep inspector synced with a valid quiz from the current list without effect churn.
  const effectiveSelectedSlug =
    selectedSlug && items.some((item) => item.slug === selectedSlug)
      ? selectedSlug
      : (items[0]?.slug ?? null);

  const rangeStart = items.length === 0 ? 0 : (page - 1) * PAGE_LIMIT + 1;
  const rangeEnd = items.length === 0 ? 0 : Math.min(total, rangeStart + items.length - 1);

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      {/* LEFT (7 cols): Quiz Directory */}
      <section
        aria-label="Quiz directory"
        className="overflow-hidden border border-border bg-card lg:col-span-7"
      >
        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4 sm:p-5">
          <div
            role="group"
            aria-label="Filter by status"
            className="inline-flex gap-1 border border-border bg-muted p-1"
          >
            {STATUS_OPTIONS.map((option) => {
              const active = status === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setStatus(option.value);
                    setPage(1);
                  }}
                  className={cn(
                    "px-3 py-1 text-xs font-semibold transition-colors duration-100",
                    active
                      ? "border border-border bg-card text-foreground"
                      : "border border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by topic"
              value={topicFilter}
              onChange={(event) => {
                setTopicFilter(event.target.value);
                setPage(1);
              }}
              className="h-9 border border-border bg-background px-2.5 text-xs font-semibold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">All Topics</option>
              {topics.map((topic) => (
                <option key={topic.id} value={topic.slug}>
                  {topic.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by difficulty"
              value={difficultyFilter}
              onChange={(event) => {
                setDifficultyFilter(event.target.value as Difficulty | "");
                setPage(1);
              }}
              className="h-9 border border-border bg-background px-2.5 text-xs font-semibold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">All Difficulties</option>
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>
          </div>
        </div>

        {/* Directory List */}
        {listQuery.isLoading ? (
          <div className="divide-y divide-border">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="space-y-2 p-5">
                <div className="flex items-center justify-between gap-3">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-5 w-28" />
                </div>
                <Skeleton className="h-4 w-56" />
              </div>
            ))}
          </div>
        ) : listQuery.isError ? (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
            <AlertCircle className="size-8 text-destructive" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-heading text-base font-semibold text-foreground">
                Could not load quizzes
              </p>
              <p className="max-w-md text-sm text-muted-foreground">
                {listQuery.error instanceof ApiError
                  ? listQuery.error.message
                  : "Please try again in a moment."}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void listQuery.refetch()}
              className="gap-1.5"
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              Retry
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
            <FolderOpen className="size-8 text-muted-foreground" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-heading text-base font-semibold text-foreground">
                No quizzes match these filters
              </p>
              <p className="max-w-md text-sm text-muted-foreground">
                Adjust the status, topic, or difficulty filters, or create a new coding quiz.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onSwitchToCreate}
              className="gap-1.5"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              Create Quiz
            </Button>
          </div>
        ) : (
          <ul className="divide-y divide-border" aria-label="Quizzes">
            {items.map((quiz) => {
              const isSelected = quiz.slug === effectiveSelectedSlug;
              return (
                <li key={quiz.id}>
                  <button
                    type="button"
                    aria-current={isSelected ? "true" : undefined}
                    onClick={() => setSelectedSlug(quiz.slug)}
                    className={cn(
                      "flex w-full flex-col gap-2.5 p-4 text-left transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:p-5",
                      isSelected
                        ? "border-l-2 border-l-primary bg-accent"
                        : "border-l-2 border-l-transparent hover:bg-muted/50",
                    )}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <span className="block truncate font-heading text-base font-semibold text-foreground">
                          {quiz.title}
                        </span>
                        <span className="block truncate font-mono text-xs text-muted-foreground">
                          /{quiz.slug}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="border border-border bg-card px-2 py-0.5 text-[11px] font-semibold text-foreground">
                          {quiz.topic.name}
                        </span>
                        <DifficultyBadge difficulty={quiz.difficulty} />
                        {quiz.isPublished ? (
                          <span className="border border-pulse-live bg-pulse-live/15 px-2 py-0.5 text-[11px] font-semibold tracking-wider text-foreground uppercase dark:text-pulse-live">
                            Published
                          </span>
                        ) : (
                          <span className="border border-warning bg-warning/15 px-2 py-0.5 text-[11px] font-semibold tracking-wider text-foreground uppercase dark:text-warning">
                            Draft
                          </span>
                        )}
                      </div>
                    </div>

                    <span className="font-mono text-xs tabular-nums text-muted-foreground">
                      {quiz.questionCount} {quiz.questionCount === 1 ? "question" : "questions"} ·{" "}
                      {formatDurationMs(quiz.timeLimitSeconds * 1000)} · Created{" "}
                      {formatDate(quiz.createdAt)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {/* Pagination Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 sm:px-5">
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            {total === 0
              ? "Showing 0 quizzes"
              : `Showing ${rangeStart}–${rangeEnd} of ${total} ${total === 1 ? "quiz" : "quizzes"}`}
          </span>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1 || listQuery.isFetching}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= totalPages || listQuery.isFetching}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </footer>
      </section>

      {/* RIGHT (5 cols): Sticky Quiz Inspector & Metadata Editor */}
      <div className="lg:col-span-5">
        <QuizInspectorCard
          slug={effectiveSelectedSlug}
          onDeleted={(deletedSlug) => {
            if (selectedSlug === deletedSlug) {
              setSelectedSlug(null);
            }
            if (items.length <= 1 && page > 1) {
              setPage((p) => Math.max(1, p - 1));
            }
          }}
          onPublishStatusChanged={() => {
            if (status !== "all" && items.length <= 1 && page > 1) {
              setPage((p) => Math.max(1, p - 1));
            }
          }}
        />
      </div>
    </div>
  );
}
