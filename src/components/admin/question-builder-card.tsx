"use client";

import { cn } from "cn";
import { ChevronDown, ChevronUp, Plus, Trash2, X } from "lucide-react";
import {
  useFieldArray,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormRegister,
  type UseFormSetValue,
} from "react-hook-form";
import type { CreateQuizFormValues } from "@/lib/validation/admin";

const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"] as const;

interface QuestionBuilderCardProps {
  index: number;
  totalQuestions: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onRemoveQuestion: () => void;
  control: Control<CreateQuizFormValues>;
  register: UseFormRegister<CreateQuizFormValues>;
  setValue: UseFormSetValue<CreateQuizFormValues>;
  errors: FieldErrors<CreateQuizFormValues>["questions"];
}

export function QuestionBuilderCard({
  index,
  totalQuestions,
  isExpanded,
  onToggleExpand,
  onRemoveQuestion,
  control,
  register,
  setValue,
  errors,
}: QuestionBuilderCardProps) {
  const {
    fields: optionFields,
    append: appendOption,
    remove: removeOption,
  } = useFieldArray({
    control,
    name: `questions.${index}.options`,
  });

  const promptValue = useWatch({ control, name: `questions.${index}.prompt` });
  const pointsValue = useWatch({ control, name: `questions.${index}.points` });
  const correctOptionIndex = useWatch({
    control,
    name: `questions.${index}.correctOptionIndex`,
  });
  const questionError = errors?.[index];
  const questionNumber = String(index + 1).padStart(2, "0");

  function handleRemoveOption(optIndex: number) {
    if (optionFields.length <= 2) {
      return;
    }
    const nextLength = optionFields.length - 1;
    removeOption(optIndex);

    if (correctOptionIndex === optIndex) {
      setValue(`questions.${index}.correctOptionIndex`, 0, { shouldValidate: true });
    } else if (correctOptionIndex > optIndex) {
      setValue(
        `questions.${index}.correctOptionIndex`,
        Math.min(correctOptionIndex - 1, nextLength - 1),
        { shouldValidate: true },
      );
    }
  }

  if (!isExpanded) {
    const hasError = Boolean(questionError);
    return (
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-3 border bg-background px-5 py-4",
          hasError ? "border-destructive" : "border-border",
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="shrink-0 border border-border bg-muted px-2 py-0.5 font-mono text-xs text-foreground">
            QUESTION {questionNumber}
          </span>
          <span className="truncate text-sm text-foreground">
            {promptValue?.trim() || "Untitled question — click Expand to edit"}
          </span>
          {hasError && (
            <span className="shrink-0 font-mono text-xs font-semibold text-destructive">
              Needs attention
            </span>
          )}
        </div>

        <div className="flex items-center gap-4">
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            {Number.isFinite(pointsValue) ? pointsValue : 100} pts · {optionFields.length} options
          </span>
          <button
            type="button"
            aria-expanded={false}
            onClick={onToggleExpand}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            Expand
            <ChevronDown className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <article className="flex flex-col gap-4 border border-border bg-background p-5 sm:p-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="border border-primary/30 bg-accent px-2.5 py-1 font-mono text-xs font-semibold text-primary">
            QUESTION {questionNumber}
          </span>
          {totalQuestions > 1 && (
            <button
              type="button"
              aria-expanded={true}
              onClick={onToggleExpand}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              Collapse
              <ChevronUp className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <label className="inline-flex items-center gap-2">
            <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              Points
            </span>
            <input
              type="number"
              min={10}
              max={1000}
              step={10}
              aria-label={`Question ${questionNumber} points`}
              aria-invalid={Boolean(questionError?.points)}
              className="w-20 border border-input bg-card px-2.5 py-1 font-mono text-xs tabular-nums text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
              {...register(`questions.${index}.points`, { valueAsNumber: true })}
            />
          </label>

          <button
            type="button"
            disabled={totalQuestions <= 1}
            onClick={onRemoveQuestion}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-destructive transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            Remove
          </button>
        </div>
      </div>

      {questionError?.points && (
        <p className="text-xs font-medium text-destructive">{questionError.points.message}</p>
      )}

      {/* Question Prompt */}
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={`question-${index}-prompt`}
          className="text-sm font-semibold text-foreground"
        >
          Question Prompt
        </label>
        <textarea
          id={`question-${index}-prompt`}
          rows={2}
          aria-invalid={Boolean(questionError?.prompt)}
          placeholder="What is the time and auxiliary space complexity of the algorithm below?"
          className="w-full border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
          {...register(`questions.${index}.prompt`)}
        />
        {questionError?.prompt && (
          <p className="text-xs font-medium text-destructive">{questionError.prompt.message}</p>
        )}
      </div>

      {/* Code Snippet (Optional) */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`question-${index}-code`} className="text-sm font-semibold text-foreground">
          Code Snippet <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <textarea
          id={`question-${index}-code`}
          rows={4}
          spellCheck={false}
          aria-invalid={Boolean(questionError?.codeSnippet)}
          placeholder="// Optional code block shown above answer choices"
          className="w-full border border-border bg-[#0B0D12] px-3.5 py-2.5 font-mono text-[13px] leading-5 text-[#F8FAFC] placeholder:text-[#64748B] focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
          {...register(`questions.${index}.codeSnippet`)}
        />
        {questionError?.codeSnippet && (
          <p className="text-xs font-medium text-destructive">
            {questionError.codeSnippet.message}
          </p>
        )}
      </div>

      {/* Answer Options */}
      <div className="flex flex-col gap-2.5">
        <span className="text-sm font-semibold text-foreground">
          Answer Options{" "}
          <span className="font-normal text-muted-foreground">(select the correct answer)</span>
        </span>

        <div className="flex flex-col gap-2">
          {optionFields.map((optField, optIndex) => {
            const letter = OPTION_LETTERS[optIndex] ?? String(optIndex + 1);
            const isCorrect = correctOptionIndex === optIndex;
            const optError = questionError?.options?.[optIndex]?.text;

            return (
              <div key={optField.id} className="flex flex-col gap-1">
                <div
                  className={cn(
                    "flex items-center gap-2.5 border bg-card px-2.5 py-1.5 transition-colors",
                    isCorrect ? "border-primary" : "border-border",
                  )}
                >
                  <input
                    type="radio"
                    name={`question-${index}-correct`}
                    checked={isCorrect}
                    onChange={() =>
                      setValue(`questions.${index}.correctOptionIndex`, optIndex, {
                        shouldValidate: true,
                      })
                    }
                    aria-label={`Mark option ${letter} as correct`}
                    className="size-4 accent-primary"
                  />

                  <span
                    className={cn(
                      "inline-flex size-7 shrink-0 items-center justify-center border font-mono text-xs font-semibold",
                      isCorrect
                        ? "border-primary bg-accent text-primary"
                        : "border-border bg-muted text-foreground",
                    )}
                  >
                    {letter}
                  </span>

                  <input
                    type="text"
                    placeholder={`Option ${letter} text`}
                    aria-label={`Question ${questionNumber} option ${letter}`}
                    aria-invalid={Boolean(optError)}
                    className="min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                    {...register(`questions.${index}.options.${optIndex}.text`)}
                  />

                  {isCorrect && (
                    <span className="shrink-0 border border-pulse-live bg-pulse-live/15 px-2 py-0.5 text-[11px] font-semibold tracking-wider text-foreground uppercase dark:text-pulse-live">
                      Correct
                    </span>
                  )}

                  <button
                    type="button"
                    disabled={optionFields.length <= 2}
                    onClick={() => handleRemoveOption(optIndex)}
                    aria-label={`Remove option ${letter}`}
                    className="p-1 text-muted-foreground transition-colors hover:text-destructive disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </div>

                {optError && (
                  <p className="pl-2 text-xs font-medium text-destructive">{optError.message}</p>
                )}
              </div>
            );
          })}
        </div>

        {questionError?.options?.root && (
          <p className="text-xs font-medium text-destructive">
            {questionError.options.root.message}
          </p>
        )}
        {questionError?.correctOptionIndex && (
          <p className="text-xs font-medium text-destructive">
            {questionError.correctOptionIndex.message}
          </p>
        )}

        {optionFields.length < 6 && (
          <div className="pt-1">
            <button
              type="button"
              onClick={() => appendOption({ text: "" })}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              Add Option ({optionFields.length}/6)
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
