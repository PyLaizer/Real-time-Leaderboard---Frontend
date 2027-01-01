"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "cn";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  RotateCcw,
  Send,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Button, buttonVariants } from "@/components/ui/button";
import { DifficultyBadge } from "@/components/ui/difficulty-badge";
import { formatDurationMs } from "@/lib/format";
import type { QuizDetailDto, SubmitAttemptDto } from "@/types/api";

const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"] as const;

interface QuizRunnerProps {
  quiz: QuizDetailDto;
  isSubmitting: boolean;
  submitError: string | null;
  isSessionExpired: boolean;
  onSubmit: (payload: SubmitAttemptDto) => void;
  onTimeoutNoAnswers: () => void;
}

export function QuizRunner({
  quiz,
  isSubmitting,
  submitError,
  isSessionExpired,
  onSubmit,
  onTimeoutNoAnswers,
}: QuizRunnerProps) {
  const questions = React.useMemo(
    () => [...quiz.questions].sort((a, b) => a.orderIndex - b.orderIndex),
    [quiz.questions],
  );

  const totalTimeMs = Math.max(1_000, quiz.timeLimitSeconds * 1000);
  const startedAtRef = React.useRef<number | null>(null);
  const frozenElapsedMsRef = React.useRef<number | null>(null);
  const autoSubmittedRef = React.useRef(false);
  const onSubmitRef = React.useRef(onSubmit);
  const onTimeoutRef = React.useRef(onTimeoutNoAnswers);
  const isPausedRef = React.useRef(false);

  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [selectedAnswers, setSelectedAnswers] = React.useState<Record<string, number>>({});
  const [remainingMs, setRemainingMs] = React.useState(totalTimeMs);
  const [srAnnouncement, setSrAnnouncement] = React.useState("");

  const selectedAnswersRef = React.useRef(selectedAnswers);
  const announcedLowRef = React.useRef(false);
  const announcedCriticalRef = React.useRef(false);
  const questionHeadingRef = React.useRef<HTMLHeadingElement | null>(null);

  React.useEffect(() => {
    onSubmitRef.current = onSubmit;
  }, [onSubmit]);

  React.useEffect(() => {
    onTimeoutRef.current = onTimeoutNoAnswers;
  }, [onTimeoutNoAnswers]);

  React.useEffect(() => {
    selectedAnswersRef.current = selectedAnswers;
  }, [selectedAnswers]);

  React.useEffect(() => {
    isPausedRef.current = isSubmitting || isSessionExpired;
  }, [isSubmitting, isSessionExpired]);

  const buildSubmissionPayload = React.useCallback((): SubmitAttemptDto => {
    const startedAt = startedAtRef.current ?? Date.now();
    const rawElapsed = frozenElapsedMsRef.current ?? Date.now() - startedAt;
    const completionTimeMs = Math.max(0, Math.min(86_400_000, Math.round(rawElapsed)));
    const answers = Object.entries(selectedAnswersRef.current).map(
      ([questionId, selectedOptionIndex]) => ({
        questionId,
        selectedOptionIndex,
      }),
    );
    return { answers, completionTimeMs };
  }, []);

  // Initialize start timestamp once on mount and drive countdown without resetting on mutation state
  React.useEffect(() => {
    if (startedAtRef.current === null) {
      startedAtRef.current = Date.now();
    }

    const timer = window.setInterval(() => {
      if (isPausedRef.current || autoSubmittedRef.current) {
        return;
      }
      const startedAt = startedAtRef.current ?? Date.now();
      const elapsed = Date.now() - startedAt;
      const nextRemaining = Math.max(0, totalTimeMs - elapsed);
      setRemainingMs(nextRemaining);

      const ratio = nextRemaining / totalTimeMs;
      if (ratio <= 0.1 && !announcedCriticalRef.current && nextRemaining > 0) {
        announcedCriticalRef.current = true;
        setSrAnnouncement("Less than 10 percent time remaining.");
      } else if (ratio <= 0.25 && !announcedLowRef.current && nextRemaining > 0) {
        announcedLowRef.current = true;
        setSrAnnouncement("Less than 25 percent time remaining.");
      }

      if (nextRemaining === 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        frozenElapsedMsRef.current = totalTimeMs;
        window.clearInterval(timer);
        setSrAnnouncement("Time expired. Submitting your selected answers.");
        const payload = buildSubmissionPayload();
        if (payload.answers.length > 0) {
          onSubmitRef.current(payload);
        } else {
          onTimeoutRef.current();
        }
      }
    }, 250);

    return () => window.clearInterval(timer);
  }, [totalTimeMs, buildSubmissionPayload]);

  // Move focus to active question heading on question navigation
  React.useEffect(() => {
    if (currentIndex > 0) {
      questionHeadingRef.current?.focus();
    }
  }, [currentIndex]);

  const activeQuestion = questions[currentIndex];
  const answeredCount = Object.keys(selectedAnswers).length;
  const totalQuestions = questions.length;
  const isExpired = remainingMs === 0;
  const isEditingLocked = isSubmitting || isExpired || isSessionExpired;

  const handleSelectOption = React.useCallback(
    (optionIndex: number) => {
      if (isEditingLocked || !activeQuestion) {
        return;
      }
      setSelectedAnswers((prev) => ({
        ...prev,
        [activeQuestion.id]: optionIndex,
      }));
    },
    [activeQuestion, isEditingLocked],
  );

  // Keyboard shortcuts (1-6 to select option, ArrowLeft/ArrowRight outside radiogroup & code blocks)
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        isSubmitting ||
        isSessionExpired ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (!activeQuestion) {
        return;
      }

      const targetEl = event.target instanceof HTMLElement ? event.target : null;
      if (targetEl?.isContentEditable) {
        return;
      }

      const num = Number.parseInt(event.key, 10);
      if (num >= 1 && num <= activeQuestion.options.length && !isExpired) {
        event.preventDefault();
        handleSelectOption(num - 1);
        return;
      }

      if (targetEl?.closest('[role="radiogroup"], pre')) {
        return;
      }

      if (event.key === "ArrowLeft" && currentIndex > 0) {
        event.preventDefault();
        setCurrentIndex((idx) => Math.max(0, idx - 1));
      } else if (event.key === "ArrowRight" && currentIndex < totalQuestions - 1) {
        event.preventDefault();
        setCurrentIndex((idx) => Math.min(totalQuestions - 1, idx + 1));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    activeQuestion,
    currentIndex,
    handleSelectOption,
    isExpired,
    isSessionExpired,
    isSubmitting,
    totalQuestions,
  ]);

  if (!activeQuestion) {
    return null;
  }

  const remainingRatio = Math.max(0, Math.min(1, remainingMs / totalTimeMs));
  const remainingPercent = remainingRatio * 100;
  const displayRemainingMs = Math.ceil(remainingMs / 1000) * 1000;
  const isCriticalTime = remainingRatio <= 0.1;
  const isLowTime = !isCriticalTime && remainingRatio <= 0.25;

  const progressBarColor = isCriticalTime
    ? "bg-destructive"
    : isLowTime
      ? "bg-warning"
      : "bg-primary";

  const selectedIndex = selectedAnswers[activeQuestion.id];
  const isLastQuestion = currentIndex === totalQuestions - 1;
  const canSubmitNow =
    !isSessionExpired &&
    answeredCount > 0 &&
    (isLastQuestion || answeredCount === totalQuestions || isExpired);

  function handleManualSubmit() {
    if (isSubmitting || isSessionExpired || answeredCount === 0) {
      return;
    }
    if (frozenElapsedMsRef.current === null && startedAtRef.current !== null) {
      frozenElapsedMsRef.current = Date.now() - startedAtRef.current;
    }
    onSubmit(buildSubmissionPayload());
  }

  function handleRadioKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, optionIdx: number) {
    if (isEditingLocked) {
      return;
    }
    const count = activeQuestion.options.length;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      handleSelectOption((optionIdx + 1) % count);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      handleSelectOption((optionIdx - 1 + count) % count);
    }
  }

  const loginHref = `/login?next=${encodeURIComponent(`/quizzes/${quiz.slug}`)}`;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Screen-reader live timer announcements */}
      <div role="status" aria-live="polite" className="sr-only">
        {srAnnouncement}
      </div>

      {/* 1. Sticky Quiz Telemetry Bar */}
      <section
        aria-label="Quiz progress and timer"
        className="hero-ambient-bg sticky top-16 z-30 overflow-hidden border border-border bg-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-sm font-semibold text-foreground">
              <span className="font-mono text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase">
                {quiz.topic.name}
              </span>
              <span aria-hidden="true" className="mx-2 text-muted-foreground">
                ·
              </span>
              {quiz.title}
            </span>
            <DifficultyBadge difficulty={quiz.difficulty} />
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono text-xs font-medium text-muted-foreground tabular-nums">
              Question {currentIndex + 1} of {totalQuestions}
            </span>
            <motion.span
              role="timer"
              aria-live="off"
              animate={isCriticalTime && !isExpired ? { scale: [1, 1.07, 1] } : { scale: 1 }}
              transition={
                isCriticalTime && !isExpired
                  ? { duration: 0.9, repeat: Infinity, ease: "easeInOut" }
                  : { duration: 0.15 }
              }
              className={cn(
                "inline-flex items-center gap-1.5 font-mono text-lg font-bold tabular-nums",
                isCriticalTime
                  ? "text-destructive"
                  : isLowTime
                    ? "text-warning"
                    : "text-foreground",
              )}
            >
              <Clock className="size-4" aria-hidden="true" />
              {formatDurationMs(displayRemainingMs)}
            </motion.span>
          </div>
        </div>

        {/* Flush 4px Countdown Progress Bar */}
        <div
          role="progressbar"
          aria-label="Time remaining"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(remainingPercent)}
          className="h-1 w-full bg-muted"
        >
          <div
            className={cn(
              "h-full transition-[width,background-color] duration-200",
              progressBarColor,
            )}
            style={{ width: `${remainingPercent}%` }}
          />
        </div>
      </section>

      {/* Session Expired Recovery Banner */}
      {isSessionExpired && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <div className="flex items-center gap-2.5">
            <Lock className="size-4 shrink-0" aria-hidden="true" />
            <span>Your session ended. Sign in again to submit your quiz attempt.</span>
          </div>
          <Link
            href={loginHref}
            className={cn(buttonVariants({ variant: "default" }), "h-8 px-3 text-xs font-semibold")}
          >
            Sign In
          </Link>
        </div>
      )}

      {/* Submission Error Banner with Retry Action */}
      {submitError && !isSessionExpired && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{submitError}</span>
          </div>
          {answeredCount > 0 && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isSubmitting}
              onClick={handleManualSubmit}
              className="h-8 gap-1.5 bg-card text-foreground"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Retry Submission
            </Button>
          )}
        </div>
      )}

      {/* 2. Active Question Card */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.section
          key={activeQuestion.id}
          aria-label={`Question ${currentIndex + 1}`}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
          className="flex flex-col gap-6 border border-border bg-card p-6 sm:p-8"
        >
          <div className="flex flex-col gap-2">
            <span className="font-mono text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase tabular-nums">
              Question {String(currentIndex + 1).padStart(2, "0")} · {activeQuestion.points} pts
            </span>
            <h1
              ref={questionHeadingRef}
              tabIndex={-1}
              className="font-heading text-xl leading-[28px] font-semibold text-balance text-foreground outline-none"
            >
              {activeQuestion.prompt}
            </h1>
          </div>

          {/* Optional Code Snippet Block */}
          {activeQuestion.codeSnippet && (
            <div className="overflow-hidden border border-border bg-[#0b0d12] text-[#f8fafc]">
              <div className="flex items-center justify-between border-b border-[#232b3b] px-4 py-2">
                <span className="font-mono text-[11px] font-medium tracking-[0.08em] text-[#94a3b8] uppercase">
                  Code Snippet
                </span>
                <span className="font-mono text-[11px] font-medium text-[#94a3b8]">
                  {quiz.topic.slug}
                </span>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">
                <code>{activeQuestion.codeSnippet}</code>
              </pre>
            </div>
          )}

          {/* Answer Option Cards */}
          <div role="radiogroup" aria-label="Answer choices" className="flex flex-col gap-3">
            {activeQuestion.options.map((optionText, optionIdx) => {
              const isSelected = selectedIndex === optionIdx;
              const isTabbable = selectedIndex !== undefined ? isSelected : optionIdx === 0;
              const letter = OPTION_LETTERS[optionIdx] ?? String(optionIdx + 1);

              return (
                <motion.button
                  key={optionIdx}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  tabIndex={isTabbable ? 0 : -1}
                  disabled={isEditingLocked}
                  whileTap={isEditingLocked ? undefined : { scale: 0.99 }}
                  onClick={() => handleSelectOption(optionIdx)}
                  onKeyDown={(e) => handleRadioKeyDown(e, optionIdx)}
                  className={cn(
                    "group relative flex w-full items-center gap-4 border px-4 py-3.5 text-left transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
                    isSelected
                      ? "border-primary bg-accent"
                      : "border-border bg-card hover:bg-muted/60",
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId={`selected-option-bar-${activeQuestion.id}`}
                      transition={{ type: "spring", stiffness: 520, damping: 36 }}
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 w-1 bg-primary"
                    />
                  )}
                  <span
                    className={cn(
                      "inline-flex size-8 shrink-0 items-center justify-center border font-mono text-xs font-semibold transition-colors",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-muted text-foreground group-hover:border-primary/50",
                    )}
                  >
                    {letter}
                  </span>
                  <span className="flex-1 text-[15px] leading-[22px] text-foreground">
                    {optionText}
                  </span>
                  {isSelected && (
                    <motion.span
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 540, damping: 24 }}
                      className="shrink-0"
                    >
                      <CheckCircle2 className="size-4 text-primary" aria-hidden="true" />
                    </motion.span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </motion.section>
      </AnimatePresence>

      {/* 3. Bottom Navigation & Question Map Bar */}
      <section
        aria-label="Question navigation"
        className="flex flex-col justify-between gap-4 border border-border bg-card px-4 py-3.5 sm:flex-row sm:items-center sm:px-6 sm:py-4"
      >
        {/* Numbered Question Map */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Question map">
          {questions.map((q, idx) => {
            const isCurrent = idx === currentIndex;
            const isAnswered = selectedAnswers[q.id] !== undefined;
            return (
              <button
                key={q.id}
                type="button"
                disabled={isSubmitting || isSessionExpired}
                aria-label={`Go to question ${idx + 1}${isAnswered ? " (answered)" : ""}`}
                aria-current={isCurrent ? "step" : undefined}
                onClick={() => setCurrentIndex(idx)}
                className={cn(
                  "inline-flex size-8 items-center justify-center border font-mono text-xs font-medium transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 tabular-nums",
                  isCurrent
                    ? "border-primary bg-primary text-primary-foreground"
                    : isAnswered
                      ? "border-primary/40 bg-accent text-foreground"
                      : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* Prev / Next / Submit Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={currentIndex === 0 || isSubmitting || isSessionExpired}
            onClick={() => setCurrentIndex((idx) => Math.max(0, idx - 1))}
            className="h-9 gap-1.5 bg-card px-3.5 font-semibold"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Previous
          </Button>

          {!isLastQuestion && !isExpired && (
            <Button
              type="button"
              variant={canSubmitNow ? "outline" : "default"}
              disabled={isSubmitting || isSessionExpired}
              onClick={() => setCurrentIndex((idx) => Math.min(totalQuestions - 1, idx + 1))}
              className="h-9 gap-1.5 px-4 font-semibold"
            >
              Next Question
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          )}

          {canSubmitNow && (
            <Button
              type="button"
              disabled={isSubmitting || answeredCount === 0}
              onClick={handleManualSubmit}
              className="h-9 gap-1.5 px-4 font-semibold"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Grading…
                </>
              ) : (
                <>
                  <Send className="size-4" aria-hidden="true" />
                  {isExpired && submitError
                    ? "Retry Submission"
                    : `Submit Answers (${answeredCount}/${totalQuestions})`}
                </>
              )}
            </Button>
          )}
        </div>
      </section>
    </div>
  );
}
