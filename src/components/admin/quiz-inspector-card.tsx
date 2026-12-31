"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import {
  AlertCircle,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  EyeOff,
  FileText,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api-client";
import { quizzesApi } from "@/lib/api/quizzes";
import { formatDurationMs } from "@/lib/format";
import {
  toUpdateQuizPayload,
  updateQuizSchema,
  type UpdateQuizFormValues,
} from "@/lib/validation/admin";
import type { AdminQuizDetailDto, Difficulty } from "@/types/api";

const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"] as const;
const DIFFICULTIES: readonly { value: Difficulty; label: string }[] = [
  { value: "EASY", label: "Easy" },
  { value: "MEDIUM", label: "Med" },
  { value: "HARD", label: "Hard" },
];

interface QuizMetadataEditorProps {
  quiz: AdminQuizDetailDto;
  isSaving: boolean;
  saveError: string | null;
  onSave: (values: UpdateQuizFormValues) => void;
}

function QuizMetadataEditor({ quiz, isSaving, saveError, onSave }: QuizMetadataEditorProps) {
  const form = useForm<UpdateQuizFormValues>({
    resolver: zodResolver(updateQuizSchema),
    defaultValues: {
      title: quiz.title,
      description: quiz.description ?? "",
      difficulty: quiz.difficulty,
      timeLimitSeconds: quiz.timeLimitSeconds,
    },
  });

  const { control, register, handleSubmit, setValue, formState } = form;
  const { errors, isDirty } = formState;
  const watchedDifficulty = useWatch({ control, name: "difficulty" });
  const watchedTimeLimit = useWatch({ control, name: "timeLimitSeconds" });

  return (
    <form onSubmit={handleSubmit(onSave)} noValidate className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-foreground">Metadata</h3>
        <span className="font-mono text-xs text-muted-foreground">PATCH /quizzes/:slug</span>
      </div>

      {saveError && (
        <div
          role="alert"
          className="flex items-start gap-2 border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{saveError}</span>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <Label
          htmlFor="inspector-title"
          className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase"
        >
          Quiz Title
        </Label>
        <Input id="inspector-title" aria-invalid={Boolean(errors.title)} {...register("title")} />
        {errors.title && (
          <p className="text-xs font-medium text-destructive">{errors.title.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label
          htmlFor="inspector-description"
          className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase"
        >
          Description
        </Label>
        <textarea
          id="inspector-description"
          rows={2}
          aria-invalid={Boolean(errors.description)}
          placeholder="Optional quiz summary"
          className="w-full border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
          {...register("description")}
        />
        <span className="text-xs text-muted-foreground">Leave blank to clear description</span>
        {errors.description && (
          <p className="text-xs font-medium text-destructive">{errors.description.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Difficulty
          </span>
          <div
            role="group"
            aria-label="Edit difficulty"
            className="grid h-9 grid-cols-3 gap-1 border border-border bg-muted p-1"
          >
            {DIFFICULTIES.map((item) => {
              const selected = watchedDifficulty === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    setValue("difficulty", item.value, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  className={cn(
                    "text-[11px] font-semibold tracking-wider uppercase transition-colors duration-100",
                    selected
                      ? "border border-border bg-card text-foreground"
                      : "border border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label
            htmlFor="inspector-time"
            className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase"
          >
            Time Limit (sec)
          </Label>
          <div className="flex items-center gap-1.5">
            <Input
              id="inspector-time"
              type="number"
              min={30}
              max={3600}
              step={30}
              aria-invalid={Boolean(errors.timeLimitSeconds)}
              className="h-9 font-mono text-sm tabular-nums"
              {...register("timeLimitSeconds", { valueAsNumber: true })}
            />
            <span className="shrink-0 border border-border bg-muted px-2 py-1.5 font-mono text-xs tabular-nums text-muted-foreground">
              ={" "}
              {Number.isFinite(watchedTimeLimit) && watchedTimeLimit > 0
                ? formatDurationMs(watchedTimeLimit * 1000)
                : "00:00"}
            </span>
          </div>
          {errors.timeLimitSeconds && (
            <p className="text-xs font-medium text-destructive">
              {errors.timeLimitSeconds.message}
            </p>
          )}
        </div>
      </div>

      <Button
        type="submit"
        variant="outline"
        disabled={isSaving || !isDirty}
        className="w-full gap-1.5 border-primary text-primary hover:bg-accent hover:text-primary"
      >
        {isSaving && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
        Save Metadata Changes
      </Button>
    </form>
  );
}

interface QuizInspectorCardProps {
  slug: string | null;
  onDeleted: (slug: string) => void;
  onPublishStatusChanged?: (slug: string, isPublished: boolean) => void;
}

export function QuizInspectorCard({
  slug,
  onDeleted,
  onPublishStatusChanged,
}: QuizInspectorCardProps) {
  const queryClient = useQueryClient();
  const [showAllQuestions, setShowAllQuestions] = React.useState(false);
  const [confirmingDeleteSlug, setConfirmingDeleteSlug] = React.useState<string | null>(null);
  const [saveError, setSaveError] = React.useState<{ slug: string; message: string } | null>(null);
  const [deleteError, setDeleteError] = React.useState<{ slug: string; message: string } | null>(
    null,
  );
  const [saveVersion, setSaveVersion] = React.useState(0);
  const [prevSlug, setPrevSlug] = React.useState<string | null>(slug);

  if (slug !== prevSlug) {
    setPrevSlug(slug);
    setShowAllQuestions(false);
    setConfirmingDeleteSlug(null);
    setSaveError(null);
    setDeleteError(null);
  }

  const detailQuery = useQuery({
    queryKey: ["admin", "quizzes", "detail", slug],
    queryFn: () => quizzesApi.getAdminBySlug(slug!),
    enabled: Boolean(slug),
    staleTime: 30_000,
  });

  const invalidateListAndTopicCaches = React.useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ["admin", "quizzes", "list"] });
    void queryClient.invalidateQueries({ queryKey: ["admin", "quizzes", "draft-count"] });
    void queryClient.invalidateQueries({ queryKey: ["quizzes"] });
    void queryClient.invalidateQueries({ queryKey: ["topics"] });
  }, [queryClient]);

  const togglePublishMutation = useMutation({
    mutationFn: ({ targetSlug, nextPublished }: { targetSlug: string; nextPublished: boolean }) =>
      quizzesApi.update(targetSlug, { isPublished: nextPublished }),
    onSuccess: (updated) => {
      setDeleteError((prev) => (prev?.slug === updated.slug ? null : prev));
      setConfirmingDeleteSlug((prev) => (prev === updated.slug ? null : prev));
      queryClient.setQueryData(["admin", "quizzes", "detail", updated.slug], updated);
      invalidateListAndTopicCaches();
      onPublishStatusChanged?.(updated.slug, updated.isPublished);
      toast.success(
        updated.isPublished
          ? `Published "${updated.title}" live.`
          : `Moved "${updated.title}" to drafts.`,
      );
    },
    onError: (error) => {
      const message =
        error instanceof ApiError ? error.message : "Could not update publish status.";
      toast.error(message);
    },
  });

  const updateMetadataMutation = useMutation({
    mutationFn: ({ targetSlug, values }: { targetSlug: string; values: UpdateQuizFormValues }) =>
      quizzesApi.update(targetSlug, toUpdateQuizPayload(values)),
    onSuccess: (updated) => {
      setSaveError((prev) => (prev?.slug === updated.slug ? null : prev));
      setSaveVersion((v) => v + 1);
      queryClient.setQueryData(["admin", "quizzes", "detail", updated.slug], updated);
      invalidateListAndTopicCaches();
      toast.success(`Saved changes to "${updated.title}".`);
    },
    onError: (error, variables) => {
      const message = error instanceof ApiError ? error.message : "Could not save quiz changes.";
      setSaveError({ slug: variables.targetSlug, message });
      toast.error(message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (targetSlug: string) => quizzesApi.remove(targetSlug),
    onSuccess: (_data, targetSlug) => {
      setDeleteError((prev) => (prev?.slug === targetSlug ? null : prev));
      setConfirmingDeleteSlug((prev) => (prev === targetSlug ? null : prev));
      queryClient.removeQueries({ queryKey: ["admin", "quizzes", "detail", targetSlug] });
      invalidateListAndTopicCaches();
      toast.success("Draft quiz deleted.");
      onDeleted(targetSlug);
    },
    onError: (error, targetSlug) => {
      const message = error instanceof ApiError ? error.message : "Could not delete quiz.";
      setDeleteError({ slug: targetSlug, message });
      setConfirmingDeleteSlug((prev) => (prev === targetSlug ? null : prev));
      toast.error(message);
    },
  });

  if (!slug) {
    return (
      <aside
        aria-label="Quiz inspector and metadata editor"
        className="flex flex-col items-center justify-center gap-3 border border-border bg-card p-8 text-center lg:sticky lg:top-24"
      >
        <FileText className="size-7 text-muted-foreground" aria-hidden="true" />
        <div className="space-y-1">
          <h2 className="font-heading text-base font-semibold text-foreground">
            Select a quiz to inspect
          </h2>
          <p className="text-xs text-muted-foreground">
            Choose any quiz from the directory to edit metadata, audit answer keys, or manage
            publishing.
          </p>
        </div>
      </aside>
    );
  }

  if (detailQuery.isLoading) {
    return (
      <aside
        aria-label="Quiz inspector and metadata editor"
        className="flex flex-col gap-5 border border-border bg-card p-6 lg:sticky lg:top-24"
      >
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-32 w-full" />
      </aside>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    const message =
      detailQuery.error instanceof ApiError
        ? detailQuery.error.message
        : "Could not load quiz details.";

    return (
      <aside
        aria-label="Quiz inspector and metadata editor"
        className="flex flex-col items-center gap-3 border border-border bg-card p-8 text-center lg:sticky lg:top-24"
      >
        <AlertCircle className="size-7 text-destructive" aria-hidden="true" />
        <p className="text-sm font-semibold text-foreground">Failed to load quiz</p>
        <p className="text-xs text-muted-foreground">{message}</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void detailQuery.refetch()}
          className="gap-1.5"
        >
          <RefreshCw className="size-3.5" aria-hidden="true" />
          Retry
        </Button>
      </aside>
    );
  }

  const quiz = detailQuery.data;
  const orderedQuestions = [...quiz.questions].sort((a, b) => a.orderIndex - b.orderIndex);
  const visibleQuestions = showAllQuestions ? orderedQuestions : orderedQuestions.slice(0, 2);
  const hiddenCount = Math.max(0, orderedQuestions.length - visibleQuestions.length);
  const isConfirmingDelete = confirmingDeleteSlug === quiz.slug;
  const activeSaveError = saveError?.slug === quiz.slug ? saveError.message : null;
  const activeDeleteError = deleteError?.slug === quiz.slug ? deleteError.message : null;
  const editorResetKey = `${quiz.slug}:${quiz.title}:${quiz.description ?? ""}:${quiz.difficulty}:${quiz.timeLimitSeconds}:${saveVersion}`;

  return (
    <aside
      aria-label="Quiz inspector and metadata editor"
      className="flex flex-col gap-6 border border-border bg-card p-6 lg:sticky lg:top-24"
    >
      {/* Inspector Header */}
      <div className="flex flex-col gap-3 border-b border-border pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {quiz.isPublished ? (
              <span className="border border-pulse-live bg-pulse-live/15 px-2 py-0.5 text-[11px] font-semibold tracking-wider text-foreground uppercase dark:text-pulse-live">
                Published
              </span>
            ) : (
              <span className="border border-warning bg-warning/15 px-2 py-0.5 text-[11px] font-semibold tracking-wider text-foreground uppercase dark:text-warning">
                Draft
              </span>
            )}
            <span className="font-mono text-xs text-muted-foreground">/{quiz.slug}</span>
          </div>

          {quiz.isPublished && (
            <Link
              href={`/quizzes/${encodeURIComponent(quiz.slug)}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              View Live
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>

        <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
          Edit Quiz &amp; Answer Keys
        </h2>

        <Button
          type="button"
          variant={quiz.isPublished ? "outline" : "default"}
          disabled={togglePublishMutation.isPending}
          onClick={() =>
            togglePublishMutation.mutate({
              targetSlug: quiz.slug,
              nextPublished: !quiz.isPublished,
            })
          }
          className="w-full gap-1.5 font-semibold"
        >
          {togglePublishMutation.isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : quiz.isPublished ? (
            <EyeOff className="size-4" aria-hidden="true" />
          ) : (
            <Upload className="size-4" aria-hidden="true" />
          )}
          {quiz.isPublished ? "Unpublish to Draft" : "Publish Quiz Live"}
        </Button>
      </div>

      {/* Section 1: Editable Metadata */}
      <QuizMetadataEditor
        key={editorResetKey}
        quiz={quiz}
        isSaving={updateMetadataMutation.isPending}
        saveError={activeSaveError}
        onSave={(values) => updateMetadataMutation.mutate({ targetSlug: quiz.slug, values })}
      />

      {/* Section 2: Read-Only Answer Key Audit */}
      <section
        aria-label="Answer key audit"
        className="flex flex-col gap-3 border-t border-border pt-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-foreground">
            Answer Key Audit ({orderedQuestions.length}{" "}
            {orderedQuestions.length === 1 ? "Question" : "Questions"})
          </h3>
          <span className="font-mono text-xs text-muted-foreground">Read-only</span>
        </div>

        <div className="flex flex-col gap-2.5">
          {visibleQuestions.map((question, idx) => {
            const qNum = String(idx + 1).padStart(2, "0");
            const letter =
              OPTION_LETTERS[question.correctOptionIndex] ??
              String(question.correctOptionIndex + 1);
            const correctText =
              question.options[question.correctOptionIndex] ?? "Invalid option index";

            return (
              <div
                key={question.id}
                className="flex flex-col gap-1.5 border border-border bg-muted/50 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
                    Q{qNum} · {question.points} pts
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {question.options.length} options
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{question.prompt}</p>
                <div className="border border-pulse-live bg-pulse-live/15 px-2.5 py-1">
                  <span className="font-mono text-xs text-foreground dark:text-pulse-live">
                    Correct: {letter} · {correctText}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {orderedQuestions.length > 2 && (
          <button
            type="button"
            aria-expanded={showAllQuestions}
            onClick={() => setShowAllQuestions((prev) => !prev)}
            className="inline-flex items-center gap-1 self-start font-mono text-xs font-semibold text-primary hover:underline"
          >
            {showAllQuestions ? (
              <>
                Show fewer questions
                <ChevronUp className="size-3.5" aria-hidden="true" />
              </>
            ) : (
              <>
                +{hiddenCount} more {hiddenCount === 1 ? "question" : "questions"}
                <ChevronDown className="size-3.5" aria-hidden="true" />
              </>
            )}
          </button>
        )}
      </section>

      {/* Section 3: Danger Zone */}
      <section aria-label="Danger zone" className="border-t border-border pt-5">
        <div className="flex flex-col gap-3 border border-destructive/60 p-4">
          <h3 className="text-sm font-semibold text-destructive">Delete Draft Quiz</h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {quiz.isPublished
              ? "Published quizzes cannot be deleted. Unpublish this quiz to draft first."
              : "Only unpublished drafts with zero player submissions can be permanently deleted."}
          </p>

          {activeDeleteError && (
            <div
              role="alert"
              className="flex items-start gap-2 border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{activeDeleteError}</span>
            </div>
          )}

          {isConfirmingDelete && !quiz.isPublished ? (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="destructive"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(quiz.slug)}
                className="flex-1 gap-1.5 font-semibold"
              >
                {deleteMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 className="size-4" aria-hidden="true" />
                )}
                Confirm Delete
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={deleteMutation.isPending}
                onClick={() => setConfirmingDeleteSlug(null)}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="outline"
              disabled={quiz.isPublished || deleteMutation.isPending}
              onClick={() => {
                setDeleteError(null);
                setConfirmingDeleteSlug(quiz.slug);
              }}
              className="w-full gap-1.5 border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive disabled:opacity-45"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Delete Quiz
            </Button>
          )}
        </div>
      </section>
    </aside>
  );
}
