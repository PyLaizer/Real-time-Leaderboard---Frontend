"use client";

import Link from "next/link";
import { cn } from "cn";
import { ArrowLeft, ArrowRight, Clock, HelpCircle, Lock, Zap } from "lucide-react";
import { motion } from "motion/react";
import { AmbientHeroSurface } from "@/components/ui/ambient-hero-surface";
import { Button, buttonVariants } from "@/components/ui/button";
import { DifficultyBadge } from "@/components/ui/difficulty-badge";
import { formatDurationMs } from "@/lib/format";
import type { QuizDetailDto } from "@/types/api";

interface QuizBriefingProps {
  quiz: QuizDetailDto;
  isAuthenticated: boolean;
  isInitializing: boolean;
  onStart: () => void;
}

export function QuizBriefing({
  quiz,
  isAuthenticated,
  isInitializing,
  onStart,
}: QuizBriefingProps) {
  const totalBasePoints = quiz.questions.reduce((sum, q) => sum + q.points, 0);
  const loginHref = `/login?next=${encodeURIComponent(`/quizzes/${quiz.slug}`)}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8"
    >
      <div>
        <Link
          href="/quizzes"
          className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to Quizzes
        </Link>
      </div>

      {/* Main Briefing Card */}
      <AmbientHeroSurface>
        <div className="h-1 w-full bg-primary" aria-hidden="true" />
        <div className="flex flex-col gap-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
              {quiz.topic.name} · Quiz Briefing
            </span>
            <DifficultyBadge difficulty={quiz.difficulty} />
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="font-heading text-3xl leading-tight font-bold tracking-tight text-foreground sm:text-4xl">
              {quiz.title}
            </h1>
            {quiz.description && (
              <p className="max-w-prose text-[15px] leading-[22px] text-muted-foreground">
                {quiz.description}
              </p>
            )}
          </div>

          {/* 3 Telemetry Tiles */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1 border border-border bg-background p-4">
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="text-xs font-semibold tracking-[0.08em] uppercase">Questions</span>
                <HelpCircle className="size-4 text-primary" aria-hidden="true" />
              </div>
              <span className="font-mono text-2xl font-bold text-foreground tabular-nums">
                {quiz.questions.length}
              </span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {totalBasePoints.toLocaleString("en-US")} base pts
              </span>
            </div>

            <div className="flex flex-col gap-1 border border-border bg-background p-4">
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="text-xs font-semibold tracking-[0.08em] uppercase">
                  Time Limit
                </span>
                <Clock className="size-4 text-warning" aria-hidden="true" />
              </div>
              <span className="font-mono text-2xl font-bold text-foreground tabular-nums">
                {formatDurationMs(quiz.timeLimitSeconds * 1000)}
              </span>
              <span className="font-mono text-xs text-muted-foreground">MM:SS countdown</span>
            </div>

            <div className="flex flex-col gap-1 border border-border bg-background p-4">
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="text-xs font-semibold tracking-[0.08em] uppercase">
                  Speed Bonus
                </span>
                <Zap className="size-4 text-pulse-live" aria-hidden="true" />
              </div>
              <span className="font-mono text-2xl font-bold text-foreground tabular-nums">
                +20%
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                Proportional to time left
              </span>
            </div>
          </div>

          {/* Scoring Rules Note */}
          <div className="border border-border bg-muted/60 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
            <strong className="font-semibold text-foreground">Scoring Rules:</strong> Answers are
            graded on the server. Retaking this quiz only adds positive improvements over your
            previous personal best to the live leaderboards. If time expires, your selected answers
            are submitted automatically.
          </div>

          {/* Action CTA */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {isInitializing ? (
              <Button disabled className="h-10 px-6 font-semibold">
                Checking session…
              </Button>
            ) : isAuthenticated ? (
              <Button
                type="button"
                onClick={onStart}
                disabled={quiz.questions.length === 0}
                className="h-10 gap-2 px-6 font-semibold"
              >
                Begin Quiz
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            ) : (
              <Link
                href={loginHref}
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "h-10 gap-2 px-6 font-semibold",
                )}
              >
                <Lock className="size-4" aria-hidden="true" />
                Sign In to Start Quiz
              </Link>
            )}

            <Link
              href={`/?topic=${encodeURIComponent(quiz.topic.slug)}`}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 bg-card px-4 font-semibold",
              )}
            >
              View Topic Standings
            </Link>
          </div>
        </div>
      </AmbientHeroSurface>
    </motion.div>
  );
}
