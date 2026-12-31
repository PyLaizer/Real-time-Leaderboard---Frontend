import { z } from "zod";
import type { CreateQuizDto, CreateTopicDto, UpdateQuizDto } from "@/types/api";

export const KEBAB_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugify(value: string, maxLength = 64): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
}

export const createTopicSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Topic name must be at least 2 characters.")
    .max(80, "Topic name cannot exceed 80 characters."),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters.")
    .max(64, "Slug cannot exceed 64 characters.")
    .regex(KEBAB_SLUG_REGEX, "Slug must be lowercase kebab-case (e.g. distributed-systems)."),
  description: z.string().trim().max(500, "Description cannot exceed 500 characters.").optional(),
});

export type CreateTopicFormValues = z.infer<typeof createTopicSchema>;

export function toCreateTopicPayload(values: CreateTopicFormValues): CreateTopicDto {
  const payload: CreateTopicDto = {
    name: values.name.trim(),
    slug: values.slug.trim(),
  };
  const description = values.description?.trim();
  if (description) {
    payload.description = description;
  }
  return payload;
}

export const createQuestionSchema = z
  .object({
    prompt: z
      .string()
      .trim()
      .min(5, "Question prompt must be at least 5 characters.")
      .max(2000, "Question prompt cannot exceed 2000 characters."),
    codeSnippet: z.string().max(5000, "Code snippet cannot exceed 5000 characters.").optional(),
    options: z
      .array(
        z.object({
          text: z
            .string()
            .trim()
            .min(1, "Option text cannot be empty.")
            .max(500, "Option cannot exceed 500 characters."),
        }),
      )
      .min(2, "Each question requires at least 2 options.")
      .max(6, "A question can have at most 6 options."),
    correctOptionIndex: z.number().int().min(0, "Select a correct answer option."),
    points: z
      .number({ error: "Enter a point value between 10 and 1000." })
      .int("Points must be a whole number.")
      .min(10, "Points must be at least 10.")
      .max(1000, "Points cannot exceed 1000."),
  })
  .refine((question) => question.correctOptionIndex < question.options.length, {
    message: "Correct option index must reference an existing option.",
    path: ["correctOptionIndex"],
  });

export const createQuizSchema = z.object({
  topicSlug: z
    .string()
    .trim()
    .min(2, "Select a topic.")
    .max(64, "Invalid topic slug.")
    .regex(KEBAB_SLUG_REGEX, "Invalid topic slug."),
  title: z
    .string()
    .trim()
    .min(3, "Quiz title must be at least 3 characters.")
    .max(120, "Quiz title cannot exceed 120 characters."),
  slug: z
    .string()
    .trim()
    .min(3, "Slug must be at least 3 characters.")
    .max(96, "Slug cannot exceed 96 characters.")
    .regex(KEBAB_SLUG_REGEX, "Slug must be lowercase kebab-case (e.g. dynamic-programming-101).")
    .refine((value) => value.toLowerCase() !== "admin", {
      message: 'Slug "admin" is reserved. Choose a different slug.',
    }),
  description: z.string().trim().max(1000, "Description cannot exceed 1000 characters.").optional(),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  timeLimitSeconds: z
    .number({ error: "Enter a time limit between 30 and 3600 seconds." })
    .int("Time limit must be a whole number of seconds.")
    .min(30, "Time limit must be at least 30 seconds.")
    .max(3600, "Time limit cannot exceed 3600 seconds (1 hour)."),
  isPublished: z.boolean(),
  questions: z
    .array(createQuestionSchema)
    .min(1, "Add at least 1 question.")
    .max(50, "A quiz can have at most 50 questions."),
});

export type CreateQuizFormValues = z.infer<typeof createQuizSchema>;

export function toCreateQuizPayload(values: CreateQuizFormValues): CreateQuizDto {
  const payload: CreateQuizDto = {
    topicSlug: values.topicSlug.trim(),
    slug: values.slug.trim(),
    title: values.title.trim(),
    difficulty: values.difficulty,
    timeLimitSeconds: values.timeLimitSeconds,
    isPublished: values.isPublished,
    questions: values.questions.map((q) => {
      const question: CreateQuizDto["questions"][number] = {
        prompt: q.prompt.trim(),
        options: q.options.map((opt) => opt.text.trim()),
        correctOptionIndex: q.correctOptionIndex,
        points: q.points,
      };
      if (q.codeSnippet && q.codeSnippet.trim().length > 0) {
        question.codeSnippet = q.codeSnippet.trimEnd();
      }
      return question;
    }),
  };

  const description = values.description?.trim();
  if (description) {
    payload.description = description;
  }

  return payload;
}

export const updateQuizSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Quiz title must be at least 3 characters.")
    .max(120, "Quiz title cannot exceed 120 characters."),
  description: z.string().trim().max(1000, "Description cannot exceed 1000 characters.").optional(),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  timeLimitSeconds: z
    .number({ error: "Enter a time limit between 30 and 3600 seconds." })
    .int("Time limit must be a whole number of seconds.")
    .min(30, "Time limit must be at least 30 seconds.")
    .max(3600, "Time limit cannot exceed 3600 seconds (1 hour)."),
});

export type UpdateQuizFormValues = z.infer<typeof updateQuizSchema>;

export function toUpdateQuizPayload(values: UpdateQuizFormValues): UpdateQuizDto {
  const trimmedDescription = values.description?.trim() ?? "";
  return {
    title: values.title.trim(),
    description: trimmedDescription.length > 0 ? trimmedDescription : null,
    difficulty: values.difficulty,
    timeLimitSeconds: values.timeLimitSeconds,
  };
}
