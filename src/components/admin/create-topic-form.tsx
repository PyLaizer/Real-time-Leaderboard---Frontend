"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Loader2, Plus, RotateCcw } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api-client";
import { topicsApi } from "@/lib/api/topics";
import {
  createTopicSchema,
  slugify,
  toCreateTopicPayload,
  type CreateTopicFormValues,
} from "@/lib/validation/admin";
import type { TopicResponseDto } from "@/types/api";

interface CreateTopicFormProps {
  title?: string;
  compact?: boolean;
  onCreated?: (topic: TopicResponseDto) => void;
}

export function CreateTopicForm({
  title = "Quick Create Topic",
  compact = true,
  onCreated,
}: CreateTopicFormProps) {
  const queryClient = useQueryClient();
  const [isSlugManual, setIsSlugManual] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const form = useForm<CreateTopicFormValues>({
    resolver: zodResolver(createTopicSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: (values: CreateTopicFormValues) => topicsApi.create(toCreateTopicPayload(values)),
    onSuccess: (created) => {
      setServerError(null);
      setIsSlugManual(false);
      form.reset({ name: "", slug: "", description: "" });
      void queryClient.invalidateQueries({ queryKey: ["topics"] });
      toast.success(`Topic "${created.name}" created.`);
      onCreated?.(created);
    },
    onError: (error) => {
      const message =
        error instanceof ApiError
          ? error.message
          : "Could not create topic. Please check your inputs and try again.";
      setServerError(message);
      toast.error(message);
    },
  });

  const { register, handleSubmit, setValue, getValues, formState } = form;
  const { errors } = formState;

  const nameField = register("name", {
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      if (!isSlugManual) {
        setValue("slug", slugify(event.target.value, 64), {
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
    setValue("slug", slugify(getValues("name") || "", 64), { shouldValidate: true });
  }

  return (
    <section aria-label={title} className="flex flex-col gap-4 border border-border bg-card p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        <span className="font-mono text-xs text-muted-foreground">POST /topics</span>
      </div>

      <form
        onSubmit={handleSubmit((values) => createMutation.mutate(values))}
        noValidate
        className="flex flex-col gap-4"
      >
        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-2 border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <Label htmlFor={compact ? "quick-topic-name" : "topic-name"}>Topic Name</Label>
          <Input
            id={compact ? "quick-topic-name" : "topic-name"}
            placeholder="e.g. Distributed Systems"
            aria-invalid={Boolean(errors.name)}
            {...nameField}
          />
          {errors.name && (
            <p className="text-xs font-medium text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor={compact ? "quick-topic-slug" : "topic-slug"}>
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
            id={compact ? "quick-topic-slug" : "topic-slug"}
            placeholder="distributed-systems"
            aria-invalid={Boolean(errors.slug)}
            className="bg-muted/60 font-mono text-xs"
            {...slugField}
          />
          {errors.slug && (
            <p className="text-xs font-medium text-destructive">{errors.slug.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor={compact ? "quick-topic-desc" : "topic-desc"}>
            Description <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          {compact ? (
            <Input
              id="quick-topic-desc"
              placeholder="Consensus, replication, and partitioning"
              aria-invalid={Boolean(errors.description)}
              {...register("description")}
            />
          ) : (
            <textarea
              id="topic-desc"
              rows={3}
              placeholder="Consensus, replication, sharding, and fault-tolerant systems."
              aria-invalid={Boolean(errors.description)}
              className="w-full border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
              {...register("description")}
            />
          )}
          {errors.description && (
            <p className="text-xs font-medium text-destructive">{errors.description.message}</p>
          )}
        </div>

        <Button
          type="submit"
          variant={compact ? "outline" : "default"}
          disabled={createMutation.isPending}
          className="w-full gap-1.5 font-semibold"
        >
          {createMutation.isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Plus className="size-4" aria-hidden="true" />
          )}
          Create Topic
        </Button>
      </form>
    </section>
  );
}
