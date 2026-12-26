"use client";

import * as React from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import { AlertCircle, ArrowLeft, Clock, FileQuestion, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api-client";
import { quizzesApi } from "@/lib/api/quizzes";
import { decodePathSegment } from "@/lib/format";
import { useAuth } from "@/providers/auth-provider";
import type { AttemptResultDto, SubmitAttemptDto } from "@/types/api";
import { QuizBriefing } from "./quiz-briefing";
import { QuizResults } from "./quiz-results";
import { QuizRunner } from "./quiz-runner";

type ArenaPhase = "briefing" | "running" | "results" | "timeout";

export function QuizArenaView({ slug }: { slug: string }) {
  const normalizedSlug = decodePathSegment(slug).trim().toLowerCase();
  const queryClient = useQueryClient();
  const { isAuthenticated, isInitializing } = useAuth();

  const [phase, setPhase] = React.useState<ArenaPhase>("briefing");
  const [attemptKey, setAttemptKey] = React.useState(0);
  const [result, setResult] = React.useState<AttemptResultDto | null>(null);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [submitAuthFailed, setSubmitAuthFailed] = React.useState(false);

  const quizQuery = useQuery({
    queryKey: ["quizzes", normalizedSlug],
    queryFn: () => quizzesApi.getBySlug(normalizedSlug),
  });

  const submitMutation = useMutation({
    mutationFn: (payload: SubmitAttemptDto) => quizzesApi.submitAttempt(normalizedSlug, payload),
    onSuccess: (attemptResult) => {
      setSubmitError(null);
      setSubmitAuthFailed(false);
      setResult(attemptResult);
      setPhase("results");
      if (attemptResult.isNewPersonalBest) {
        toast.success(
          `New Personal Best! ${attemptResult.score.toLocaleString("en-US")} pts${
            attemptResult.scoreDelta > 0
              ? ` (+${attemptResult.scoreDelta.toLocaleString("en-US")} pts)`
              : ""
          }`,
        );
      }
      void queryClient.invalidateQueries({ queryKey: ["me", "scores"] });
      void queryClient.invalidateQueries({ queryKey: ["me", "rank"] });
      void queryClient.invalidateQueries({ queryKey: ["me", "stats"] });
      void queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        if (error.statusCode === 401) {
          setSubmitAuthFailed(true);
          setSubmitError("Your session expired. Sign in again to submit your quiz.");
        } else {
          setSubmitError(error.messages.join(" "));
        }
      } else {
        setSubmitError("Could not submit your answers. Please try again.");
      }
    },
  });

  const { mutate: submitAttempt } = submitMutation;

  const handleStart = React.useCallback(() => {
    setSubmitError(null);
    setSubmitAuthFailed(false);
    setResult(null);
    setAttemptKey((k) => k + 1);
    setPhase("running");
  }, []);

  const handleSubmit = React.useCallback(
    (payload: SubmitAttemptDto) => {
      setSubmitError(null);
      setSubmitAuthFailed(false);
      submitAttempt(payload);
    },
    [submitAttempt],
  );

  const handleTimeoutNoAnswers = React.useCallback(() => {
    setSubmitError(null);
    setPhase("timeout");
  }, []);

  if (quizQuery.isLoading) {
    return (
      <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (quizQuery.isError) {
    const isNotFound = quizQuery.error instanceof ApiError && quizQuery.error.statusCode === 404;

    return (
      <div className="mx-auto flex max-w-lg flex-col items-center justify-center gap-4 px-4 py-20 text-center">
        <div className="flex size-14 items-center justify-center border border-border bg-card">
          {isNotFound ? (
            <FileQuestion className="size-6 text-muted-foreground" aria-hidden="true" />
          ) : (
            <AlertCircle className="size-6 text-destructive" aria-hidden="true" />
          )}
        </div>
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight">
            {isNotFound ? "Quiz not found" : "Unable to load quiz"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isNotFound
              ? "This coding quiz does not exist or is no longer published."
              : "Something went wrong while loading this quiz."}
          </p>
        </div>
        <Link href="/quizzes" className={cn(buttonVariants({ variant: "outline" }), "gap-1.5")}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Quizzes
        </Link>
      </div>
    );
  }

  const quiz = quizQuery.data;
  if (!quiz) {
    return null;
  }

  if (phase === "timeout") {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center justify-center gap-5 px-4 py-20 text-center">
        <div className="flex size-14 items-center justify-center border border-warning/40 bg-warning/15">
          <Clock className="size-6 text-warning" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <p className="font-mono text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
            Time Expired
          </p>
          <h1 className="font-heading text-2xl font-bold tracking-tight">Time&apos;s Up</h1>
          <p className="text-sm text-muted-foreground">
            The countdown reached 00:00 before any answers were selected for{" "}
            <span className="font-medium text-foreground">{quiz.title}</span>.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button type="button" onClick={handleStart} className="h-10 gap-2 px-5 font-semibold">
            <RotateCcw className="size-4" aria-hidden="true" />
            Try Again
          </Button>
          <Link
            href="/quizzes"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-10 gap-1.5 px-4 font-semibold",
            )}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Quizzes
          </Link>
        </div>
      </div>
    );
  }

  if (phase === "results" && result) {
    return <QuizResults quiz={quiz} result={result} onRetake={handleStart} />;
  }

  if (phase === "running") {
    const isSessionExpired = submitAuthFailed || (!isInitializing && !isAuthenticated);
    return (
      <QuizRunner
        key={attemptKey}
        quiz={quiz}
        isSubmitting={submitMutation.isPending}
        submitError={submitError}
        isSessionExpired={isSessionExpired}
        onSubmit={handleSubmit}
        onTimeoutNoAnswers={handleTimeoutNoAnswers}
      />
    );
  }

  return (
    <QuizBriefing
      quiz={quiz}
      isAuthenticated={isAuthenticated}
      isInitializing={isInitializing}
      onStart={handleStart}
    />
  );
}
