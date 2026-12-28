"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, Plus, RotateCcw } from "lucide-react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api-client";
import { quizzesApi } from "@/lib/api/quizzes";
import { formatDurationMs } from "@/lib/format";
import {
  createQuizSchema,
  slugify,
  toCreateQuizPayload,
  type CreateQuizFormValues,
} from "@/lib/validation/admin";
import type { Difficulty, QuizDetailDto, TopicResponseDto } from "@/types/api";
import { QuestionBuilderCard } from "./question-builder-card";

const DIFFICULTIES: readonly { value: Difficulty; label: string }[] = [
  { value: "EASY", label: "Easy" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HARD", label: "Hard" },
];

function createEmptyQuestion(): CreateQuizFormValues["questions"][number] {
  return {
    prompt: "",
    codeSnippet: "",
    options: [{ text: "" }, { text: "" }, { text: "" }, { text: "" }],
    correctOptionIndex: 0,
    points: 100,
  };
}

interface CreateQuizFormProps {
  topics: TopicResponseDto[];
  preferredTopicSlug?: string;
}

export function CreateQuizForm({ topics, preferredTopicSlug }: CreateQuizFormProps) {
  const queryClient = useQueryClient();
  const [isSlugManual, setIsSlugManual] = React.useState(false);
  const [expandedIndexes, setExpandedIndexes] = React.useState<Set<number>>(() => new Set([0]));
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [lastCreated, setLastCreated] = React.useState<{
    quiz: QuizDetailDto;
    isPublished: boolean;
  } | null>(null);
  const lastAppliedPreferredTopicRef = React.useRef<string | undefined>(undefined);

  const form = useForm<CreateQuizFormValues>({
    resolver: zodResolver(createQuizSchema),
    defaultValues: {
      topicSlug: preferredTopicSlug || topics[0]?.slug || "",
      title: "",
      slug: "",
      description: "",
      difficulty: "MEDIUM",
      timeLimitSeconds: 300,
      isPublished: true,
      questions: [createEmptyQuestion()],
    },
  });

  const { control, register, handleSubmit, setValue, getValues, formState, reset } = form;
  const { errors } = formState;

  const {
    fields: questionFields,
    append: appendQuestion,
    remove: removeQuestion,
  } = useFieldArray({
    control,
    name: "questions",
  });

  const currentTopicSlug = useWatch({ control, name: "topicSlug" });
  const watchedDifficulty = useWatch({ control, name: "difficulty" });
  const watchedTimeLimit = useWatch({ control, name: "timeLimitSeconds" });
  const watchedIsPublished = useWatch({ control, name: "isPublished" });
  const watchedQuestions = useWatch({ control, name: "questions" });

  // Apply newly created preferredTopicSlug once without locking manual topic changes.
  React.useEffect(() => {
    if (
      preferredTopicSlug &&
      preferredTopicSlug !== lastAppliedPreferredTopicRef.current &&
      topics.some((t) => t.slug === preferredTopicSlug)
    ) {
      lastAppliedPreferredTopicRef.current = preferredTopicSlug;
      setValue("topicSlug", preferredTopicSlug);
    }
  }, [preferredTopicSlug, setValue, topics]);

  // Populate initial default topicSlug once topics load.
  React.useEffect(() => {
    if (!currentTopicSlug && topics.length > 0) {
      setValue("topicSlug", topics[0].slug);
    }
  }, [currentTopicSlug, setValue, topics]);

  const totalPoints = (watchedQuestions ?? []).reduce(
    (sum, q) => sum + (Number.isFinite(q?.points) ? Number(q.points) : 0),
    0,
  );

  const createQuizMutation = useMutation({
    mutationFn: (values: CreateQuizFormValues) => quizzesApi.create(toCreateQuizPayload(values)),
    onSuccess: (created, variables) => {
      setServerError(null);
      setLastCreated({ quiz: created, isPublished: variables.isPublished });
      setIsSlugManual(false);
      setExpandedIndexes(new Set([0]));
      reset({
        topicSlug: created.topic.slug,
        title: "",
        slug: "",
        description: "",
        difficulty: "MEDIUM",
        timeLimitSeconds: 300,
        isPublished: true,
        questions: [createEmptyQuestion()],
      });
      void queryClient.invalidateQueries({ queryKey: ["topics"] });
      void queryClient.invalidateQueries({ queryKey: ["quizzes"] });
      toast.success(
        variables.isPublished
          ? `Quiz "${created.title}" published.`
          : `Quiz "${created.title}" saved as draft.`,
      );
    },
    onError: (error) => {
      const message =
        error instanceof ApiError
          ? error.message
          : "Could not publish quiz. Please verify all fields and try again.";
      setServerError(message);
      toast.error(message);
    },
  });

  const titleField = register("title", {
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      if (!isSlugManual) {
        setValue("slug", slugify(event.target.value, 96), {
          shouldValidate: formState.isSubmitted,
        });
      }
    },
  });

  const slugField = register("slug", {
    onChange: () => {
      setIsSlugManual(true);
    },
  });

  function handleResetSlug() {
    setIsSlugManual(false);
    setValue("slug", slugify(getValues("title") || "", 96), { shouldValidate: true });
  }

  function handleAddQuestion() {
    if (questionFields.length >= 50) {
      return;
    }
    const nextIndex = questionFields.length;
    appendQuestion(createEmptyQuestion());
    setExpandedIndexes((prev) => {
      const next = new Set(prev);
      next.add(nextIndex);
      return next;
    });
  }

  function handleRemoveQuestion(idx: number) {
    if (questionFields.length <= 1) {
      return;
    }
    removeQuestion(idx);
    setExpandedIndexes((prev) => {
      const next = new Set<number>();
      for (const existing of prev) {
        if (existing < idx) next.add(existing);
        else if (existing > idx) next.add(existing - 1);
      }
      if (next.size === 0) {
        next.add(0);
      }
      return next;
    });
  }

  function handleToggleExpand(idx: number) {
    setExpandedIndexes((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  }

  const onInvalid = (invalidErrors: typeof errors) => {
    // Expand any collapsed question that has validation errors so the admin sees them immediately.
    const questionErrors = invalidErrors.questions;
    if (Array.isArray(questionErrors)) {
      setExpandedIndexes((prev) => {
        const next = new Set(prev);
        for (let idx = 0; idx < questionErrors.length; idx += 1) {
          if (questionErrors[idx]) {
            next.add(idx);
          }
        }
        return next;
      });
    }
  };

  return (
    <section
      aria-label="Create Quiz Builder"
      className="flex flex-col gap-6 border border-border bg-card p-6 sm:p-8"
    >
      {lastCreated && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 border border-pulse-live/50 bg-pulse-live/10 px-4 py-3"
        >
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <CheckCircle2 className="size-4 shrink-0 text-pulse-live" aria-hidden="true" />
            <span>
              {lastCreated.isPublished ? "Published" : "Saved draft"}{" "}
              <strong className="font-semibold">{lastCreated.quiz.title}</strong> (
              <span className="font-mono text-xs">/{lastCreated.quiz.slug}</span>)
            </span>
          </div>
          {lastCreated.isPublished ? (
            <Link
              href={`/quizzes/${encodeURIComponent(lastCreated.quiz.slug)}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Open Quiz Arena
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          ) : (
            <span className="border border-border bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground">
              Unpublished draft
            </span>
          )}
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2 border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit((values) => createQuizMutation.mutate(values), onInvalid)}
        noValidate
        className="flex flex-col gap-8"
      >
        {/* Section 1: Quiz Metadata */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
              Quiz Metadata
            </h2>
            <span className="font-mono text-xs text-muted-foreground">Server-graded</span>
          </div>

          {/* Row 1: Topic + Difficulty */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="quiz-topic">Topic</Label>
              <select
                id="quiz-topic"
                aria-invalid={Boolean(errors.topicSlug)}
                disabled={topics.length === 0}
                className="h-10 w-full border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-60"
                {...register("topicSlug")}
              >
                {topics.length === 0 ? (
                  <option value="">Create a topic first →</option>
                ) : (
                  topics.map((topic) => (
                    <option key={topic.id} value={topic.slug}>
                      {topic.name}
                    </option>
                  ))
                )}
              </select>
              {errors.topicSlug && (
                <p className="text-xs font-medium text-destructive">{errors.topicSlug.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-foreground">Difficulty</span>
              <div
                role="group"
                aria-label="Difficulty level"
                className="grid h-10 grid-cols-3 gap-1 border border-border bg-muted p-1"
              >
                {DIFFICULTIES.map((item) => {
                  const selected = watchedDifficulty === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setValue("difficulty", item.value, { shouldValidate: true })}
                      className={cn(
                        "text-xs font-semibold tracking-wider uppercase transition-colors duration-100",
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
          </div>

          {/* Row 2: Title + Slug */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="quiz-title">Quiz Title</Label>
              <Input
                id="quiz-title"
                placeholder="e.g. Dynamic Programming Patterns"
                aria-invalid={Boolean(errors.title)}
                {...titleField}
              />
              {errors.title && (
                <p className="text-xs font-medium text-destructive">{errors.title.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="quiz-slug">
                  Slug {isSlugManual ? "(custom)" : "(auto-generated)"}
                </Label>
                {isSlugManual && (
                  <button
                    type="button"
                    onClick={handleResetSlug}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                  >
                    <RotateCcw className="size-3" aria-hidden="true" />
                    Auto
                  </button>
                )}
              </div>
              <Input
                id="quiz-slug"
                placeholder="dynamic-programming-patterns"
                aria-invalid={Boolean(errors.slug)}
                className="bg-muted/60 font-mono text-xs"
                {...slugField}
              />
              {errors.slug && (
                <p className="text-xs font-medium text-destructive">{errors.slug.message}</p>
              )}
            </div>
          </div>

          {/* Row 3: Description */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="quiz-description">
              Description <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <textarea
              id="quiz-description"
              rows={2}
              placeholder="Master memoization, bottom-up tabulation, and state compression across timed coding questions."
              aria-invalid={Boolean(errors.description)}
              className="w-full border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs font-medium text-destructive">{errors.description.message}</p>
            )}
          </div>

          {/* Row 4: Time Limit + Publish Immediately */}
          <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="quiz-time-limit">Time Limit (seconds)</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="quiz-time-limit"
                  type="number"
                  min={30}
                  max={3600}
                  step={30}
                  aria-invalid={Boolean(errors.timeLimitSeconds)}
                  className="font-mono tabular-nums"
                  {...register("timeLimitSeconds", { valueAsNumber: true })}
                />
                <span className="shrink-0 border border-border bg-muted px-3 py-2 font-mono text-xs tabular-nums text-muted-foreground">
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

            <label className="flex h-10 cursor-pointer items-center justify-between gap-3 border border-border bg-background px-3.5">
              <span className="text-sm font-semibold text-foreground">Publish immediately</span>
              <input
                type="checkbox"
                className="size-4 accent-primary"
                {...register("isPublished")}
              />
            </label>
          </div>
        </div>

        {/* Section 2: Questions */}
        <div className="flex flex-col gap-4 border-t border-border pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
              Questions ({questionFields.length})
            </h2>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={questionFields.length >= 50}
              onClick={handleAddQuestion}
              className="gap-1.5 font-semibold"
            >
              <Plus className="size-4" aria-hidden="true" />
              Add Question
            </Button>
          </div>

          {errors.questions?.root && (
            <p className="text-xs font-medium text-destructive">{errors.questions.root.message}</p>
          )}

          <div className="flex flex-col gap-4">
            {questionFields.map((field, index) => (
              <QuestionBuilderCard
                key={field.id}
                index={index}
                totalQuestions={questionFields.length}
                isExpanded={expandedIndexes.has(index)}
                onToggleExpand={() => handleToggleExpand(index)}
                onRemoveQuestion={() => handleRemoveQuestion(index)}
                control={control}
                register={register}
                setValue={setValue}
                errors={errors.questions}
              />
            ))}
          </div>
        </div>

        {/* Bottom Submit Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
          <span className="text-xs font-medium text-muted-foreground">
            Total:{" "}
            <span className="font-mono font-semibold tabular-nums text-foreground">
              {totalPoints.toLocaleString("en-US")} pts
            </span>{" "}
            · Validates all answer keys on server before publishing.
          </span>

          <Button
            type="submit"
            disabled={createQuizMutation.isPending || topics.length === 0}
            className="gap-1.5 px-6 font-semibold"
          >
            {createQuizMutation.isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : null}
            {watchedIsPublished ? "Publish Quiz" : "Save Draft Quiz"}
            {!createQuizMutation.isPending && <ArrowRight className="size-4" aria-hidden="true" />}
          </Button>
        </div>
      </form>
    </section>
  );
}
