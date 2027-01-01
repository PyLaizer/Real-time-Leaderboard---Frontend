"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "cn";
import { ArrowLeft, ArrowRight, RotateCcw, Star } from "lucide-react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { AmbientHeroSurface } from "@/components/ui/ambient-hero-surface";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatDurationMs, formatScore } from "@/lib/format";
import type { AttemptResultDto, QuizDetailDto } from "@/types/api";

interface QuizResultsProps {
  quiz: QuizDetailDto;
  result: AttemptResultDto;
  onRetake: () => void;
}

function AnimatedScoreNumber({ value }: { value: number }) {
  const prefersReduced = useReducedMotion();
  const motionVal = useMotionValue(prefersReduced ? value : 0);
  const rounded = useTransform(motionVal, (latest) => Math.round(latest).toLocaleString("en-US"));

  React.useEffect(() => {
    if (prefersReduced) {
      motionVal.set(value);
      return;
    }
    const controls = animate(motionVal, value, {
      duration: 0.7,
      ease: [0.2, 0, 0, 1],
    });
    return () => controls.stop();
  }, [motionVal, prefersReduced, value]);

  return <motion.span>{rounded}</motion.span>;
}

export function QuizResults({ quiz, result, onRetake }: QuizResultsProps) {
  const accuracyPercent =
    result.totalQuestions > 0 ? (result.correctCount / result.totalQuestions) * 100 : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8"
    >
      {/* 1. Hero Score Banner Card */}
      <AmbientHeroSurface>
        <div
          className={cn("h-1 w-full", result.isNewPersonalBest ? "bg-pulse-lime" : "bg-primary")}
          aria-hidden="true"
        />

        <div className="flex flex-col gap-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              Attempt Graded · {quiz.topic.name}
            </span>

            {result.isNewPersonalBest && (
              <span className="inline-flex items-center gap-1.5 bg-pulse-lime px-2.5 py-1 text-xs font-semibold tracking-[0.08em] text-pulse-lime-foreground uppercase">
                <Star className="size-3.5 fill-current" aria-hidden="true" />
                New Personal Best
              </span>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="font-heading text-[28px] leading-[34px] font-bold tracking-tight text-foreground">
              {quiz.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <span className="font-mono text-4xl leading-none font-bold text-foreground tabular-nums sm:text-[44px]">
                <AnimatedScoreNumber value={result.score} /> pts
              </span>

              {result.scoreDelta > 0 ? (
                <span className="bg-pulse-lime px-2.5 py-1 font-mono text-xs font-medium text-pulse-lime-foreground tabular-nums">
                  +{result.scoreDelta.toLocaleString("en-US")} pts to leaderboard
                </span>
              ) : (
                <span className="border border-border bg-muted px-2.5 py-1 font-mono text-xs font-medium text-muted-foreground tabular-nums">
                  +0 pts (best: {formatScore(result.previousBestScore)})
                </span>
              )}
            </div>

            <p className="pt-1 text-[15px] leading-[22px] text-muted-foreground">
              {result.correctCount} of {result.totalQuestions} correct · Completed in{" "}
              <span className="font-mono text-foreground tabular-nums">
                {formatDurationMs(result.completionTimeMs)}
              </span>
              {result.previousBestScore > 0 && result.isNewPersonalBest
                ? ` · Beat previous best of ${formatScore(result.previousBestScore)}.`
                : result.previousBestScore > 0
                  ? ` · Previous personal best remains ${formatScore(result.previousBestScore)}.`
                  : " · First graded attempt recorded."}
            </p>
          </div>
        </div>
      </AmbientHeroSurface>

      {/* 2. 4-Column Score Telemetry Breakdown Grid */}
      <section
        aria-label="Score breakdown"
        className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <article className="flex flex-col justify-between gap-4 border border-border bg-card p-6">
          <span className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            Base Score
          </span>
          <span className="font-mono text-2xl font-bold text-foreground tabular-nums">
            {formatScore(result.baseScore)}
          </span>
        </article>

        <article className="flex flex-col justify-between gap-4 border border-border bg-card p-6">
          <span className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            Speed Bonus
          </span>
          <span
            className={cn(
              "font-mono text-2xl font-bold tabular-nums",
              result.speedBonus > 0 ? "text-pulse-live" : "text-muted-foreground",
            )}
          >
            +{result.speedBonus.toLocaleString("en-US")} pts
          </span>
        </article>

        <article className="flex flex-col justify-between gap-4 border border-border bg-card p-6">
          <span className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            Accuracy
          </span>
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-2xl font-bold text-foreground tabular-nums">
              {accuracyPercent.toFixed(1)}%
            </span>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {result.correctCount} / {result.totalQuestions} correct
            </span>
          </div>
        </article>

        <article className="flex flex-col justify-between gap-4 border border-border bg-card p-6">
          <span className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            Completion Time
          </span>
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-2xl font-bold text-foreground tabular-nums">
              {formatDurationMs(result.completionTimeMs)}
            </span>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              of {formatDurationMs(quiz.timeLimitSeconds * 1000)} limit
            </span>
          </div>
        </article>
      </section>

      {/* 3. Action Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={`/?topic=${encodeURIComponent(result.topicSlug)}`}
          className={cn(buttonVariants({ variant: "default" }), "h-10 gap-2 px-5 font-semibold")}
        >
          View Live Leaderboard
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>

        <Button
          type="button"
          variant="outline"
          onClick={onRetake}
          className="h-10 gap-2 bg-card px-5 font-semibold"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Retake Quiz
        </Button>

        <Link
          href="/quizzes"
          className={cn(buttonVariants({ variant: "ghost" }), "h-10 gap-1.5 px-4 font-semibold")}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Quizzes
        </Link>
      </div>
    </motion.div>
  );
}
