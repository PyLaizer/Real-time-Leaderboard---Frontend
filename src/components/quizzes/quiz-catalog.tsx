"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { AlertCircle, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import { AmbientHeroSurface } from "@/components/ui/ambient-hero-surface";
import { Button } from "@/components/ui/button";
import { DifficultyBadge } from "@/components/ui/difficulty-badge";
import { EditorialIllustration } from "@/components/ui/editorial-illustration";
import { Skeleton } from "@/components/ui/skeleton";
import { quizzesApi } from "@/lib/api/quizzes";
import { topicsApi } from "@/lib/api/topics";
import { formatDurationMs } from "@/lib/format";
import type { Difficulty } from "@/types/api";
import { getTopicTheme, TopicEmblem } from "./topic-emblem";

const PAGE_LIMIT = 12;
const DIFFICULTY_OPTIONS: Array<{ value: Difficulty | "ALL"; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "EASY", label: "EASY" },
  { value: "MEDIUM", label: "MEDIUM" },
  { value: "HARD", label: "HARD" },
];
const VALID_DIFFICULTIES = new Set<Difficulty>(["EASY", "MEDIUM", "HARD"]);

function parseDifficulty(raw: string | null): Difficulty | undefined {
  if (!raw) {
    return undefined;
  }
  const upper = raw.toUpperCase() as Difficulty;
  return VALID_DIFFICULTIES.has(upper) ? upper : undefined;
}

function parsePage(raw: string | null): number {
  const parsed = Number.parseInt(raw ?? "1", 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
}

export function QuizCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const selectedTopic = searchParams.get("topic")?.trim() || null;
  const difficulty = parseDifficulty(searchParams.get("difficulty"));
  const page = parsePage(searchParams.get("page"));

  const updateQueryParams = React.useCallback(
    (updates: { topic?: string | null; difficulty?: Difficulty | null; page?: number }) => {
      const nextTopic = updates.topic !== undefined ? updates.topic : selectedTopic;
      const nextDifficulty =
        updates.difficulty !== undefined ? updates.difficulty : (difficulty ?? null);
      const nextPage = updates.page !== undefined ? updates.page : page;

      const params = new URLSearchParams();
      if (nextTopic) {
        params.set("topic", nextTopic);
      }
      if (nextDifficulty) {
        params.set("difficulty", nextDifficulty);
      }
      if (nextPage > 1) {
        params.set("page", String(nextPage));
      }

      const qs = params.toString();
      router.replace(qs ? `/quizzes?${qs}` : "/quizzes", { scroll: false });
    },
    [selectedTopic, difficulty, page, router],
  );

  const topicsQuery = useQuery({
    queryKey: ["topics"],
    queryFn: () => topicsApi.list(),
    staleTime: 60_000,
  });

  const quizzesQuery = useQuery({
    queryKey: ["quizzes", selectedTopic ?? "all", difficulty ?? "all", page, PAGE_LIMIT],
    queryFn: () =>
      quizzesApi.list({
        topic: selectedTopic ?? undefined,
        difficulty,
        page,
        limit: PAGE_LIMIT,
      }),
  });

  const topics = topicsQuery.data ?? [];
  const quizzes = quizzesQuery.data?.items ?? [];
  const totalQuizzes = quizzesQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalQuizzes / PAGE_LIMIT));

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* 1. Compact Editorial Page Header */}
      <AmbientHeroSurface className="p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="flex max-w-2xl flex-col gap-2">
            <span className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              Quiz Arena
            </span>
            <h1 className="font-heading text-4xl leading-[1.08] font-bold tracking-tight text-balance text-foreground sm:text-[44px] sm:leading-[48px]">
              Competitive Coding Quizzes
            </h1>
            <p className="text-[15px] leading-[22px] text-pretty text-muted-foreground">
              Server-graded challenges with up to +20% speed bonus and best-score delta protection.
            </p>
          </div>

          <div className="shrink-0 border border-border bg-muted px-4 py-2 font-mono text-xs font-medium text-foreground tabular-nums">
            {quizzesQuery.isLoading
              ? "Loading catalog…"
              : `${totalQuizzes} ${selectedTopic || difficulty ? "Matching" : "Published"} ${
                  totalQuizzes === 1 ? "Quiz" : "Quizzes"
                } · ${topics.length} ${
                  topics.length === 1 ? "Topic" : "Topics"
                } · Up to +20% Speed Bonus`}
          </div>
        </div>
      </AmbientHeroSurface>

      {/* 2. Filter Control Bar */}
      <section
        aria-label="Quiz filters"
        className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center"
      >
        {/* Topic Filter Pills */}
        <div
          role="group"
          aria-label="Filter by topic"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            aria-pressed={selectedTopic === null}
            onClick={() => updateQueryParams({ topic: null, page: 1 })}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-semibold transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              selectedTopic === null
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            All Topics
          </button>

          {topicsQuery.isLoading ? (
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
                  onClick={() => updateQueryParams({ topic: topic.slug, page: 1 })}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-sm font-semibold transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  {topic.name}
                </button>
              );
            })
          )}
        </div>

        {/* Difficulty Segmented Control */}
        <div
          role="group"
          aria-label="Filter by difficulty"
          className="inline-flex w-fit items-center gap-1 border border-border bg-muted p-1"
        >
          {DIFFICULTY_OPTIONS.map((option) => {
            const active = (option.value === "ALL" && !difficulty) || option.value === difficulty;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  updateQueryParams({
                    difficulty: option.value === "ALL" ? null : option.value,
                    page: 1,
                  })
                }
                className={cn(
                  "relative px-3 py-1 text-xs font-semibold tracking-[0.06em] uppercase transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="quiz-difficulty-pill"
                    transition={{ type: "spring", stiffness: 520, damping: 38 }}
                    className="absolute inset-0 border border-border bg-card"
                  />
                )}
                <span className="relative z-10">{option.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Quiz Catalog Grid */}
      {quizzesQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-56 w-full" />
          ))}
        </div>
      ) : quizzesQuery.isError ? (
        <div className="flex flex-col items-center justify-center gap-3 border border-border bg-card px-6 py-14 text-center">
          <AlertCircle className="size-6 text-destructive" aria-hidden="true" />
          <p className="text-sm font-medium text-destructive">
            Could not load coding quizzes right now.
          </p>
          <Button variant="outline" size="sm" onClick={() => void quizzesQuery.refetch()}>
            Try again
          </Button>
        </div>
      ) : quizzes.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 border border-border bg-card px-6 py-16 text-center">
          <EditorialIllustration variant="catalog-empty" />
          <div className="space-y-1">
            <p className="font-heading text-lg font-semibold text-foreground">
              {page > 1 && totalQuizzes > 0
                ? "No quizzes on this page"
                : "No matching quizzes found"}
            </p>
            <p className="text-sm text-muted-foreground">
              {page > 1 && totalQuizzes > 0
                ? `There are ${totalQuizzes} published quizzes across ${totalPages} pages.`
                : "Try switching topics or clearing the difficulty filter."}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => updateQueryParams({ topic: null, difficulty: null, page: 1 })}
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {quizzes.map((quiz, index) => {
              const topicTheme = getTopicTheme(quiz.topic.slug);
              return (
                <motion.article
                  key={quiz.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -3 }}
                  transition={{
                    duration: 0.2,
                    delay: Math.min(index * 0.04, 0.24),
                    ease: "easeOut",
                    y: { type: "spring", stiffness: 420, damping: 28 },
                  }}
                  className={cn(
                    "group flex flex-col justify-between overflow-hidden border border-border bg-card transition-[border-color,box-shadow] duration-150 hover:shadow-md",
                    topicTheme.hoverBorderClass,
                  )}
                >
                  {/* Flush 3px Topic-Colored Top Accent Strip */}
                  <div
                    className={cn("h-[3px] w-full shrink-0", topicTheme.barClass)}
                    aria-hidden="true"
                  />

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <TopicEmblem slug={quiz.topic.slug} />
                          <span className="truncate font-mono text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase">
                            {quiz.topic.name}
                          </span>
                        </div>
                        <DifficultyBadge difficulty={quiz.difficulty} />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <h2 className="font-heading text-xl leading-[26px] font-semibold text-foreground transition-colors group-hover:text-primary">
                          <Link
                            href={`/quizzes/${encodeURIComponent(quiz.slug)}`}
                            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {quiz.title}
                          </Link>
                        </h2>
                        {quiz.description && (
                          <p className="line-clamp-2 text-[14px] leading-[20px] text-muted-foreground">
                            {quiz.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-4">
                      <span className="font-mono text-xs font-medium text-muted-foreground tabular-nums">
                        {quiz.questionCount} {quiz.questionCount === 1 ? "Q" : "Qs"} ·{" "}
                        {formatDurationMs(quiz.timeLimitSeconds * 1000)}
                      </span>

                      <Link
                        href={`/quizzes/${encodeURIComponent(quiz.slug)}`}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-primary transition-colors hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Start Quiz
                        <ArrowRight
                          className="size-4 transition-transform duration-150 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {/* 4. Pagination Footer */}
          <div className="flex items-center justify-between border border-border bg-card px-6 py-3.5">
            <span className="font-mono text-xs font-medium text-muted-foreground tabular-nums">
              Page {page} of {totalPages} · {totalQuizzes} {totalQuizzes === 1 ? "quiz" : "quizzes"}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => updateQueryParams({ page: Math.max(1, page - 1) })}
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => updateQueryParams({ page: Math.min(totalPages, page + 1) })}
              >
                Next
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
