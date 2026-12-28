"use client";

import Link from "next/link";
import { ArrowUpRight, FolderKanban } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { TopicResponseDto } from "@/types/api";

interface ExistingTopicsCardProps {
  topics: TopicResponseDto[];
  isLoading: boolean;
}

export function ExistingTopicsCard({ topics, isLoading }: ExistingTopicsCardProps) {
  return (
    <section
      aria-label="Existing Topics"
      className="flex flex-col gap-4 border border-border bg-card p-6"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
          Existing Topics
        </h2>
        <span className="border border-border bg-muted px-2 py-0.5 font-mono text-xs tabular-nums text-foreground">
          {isLoading ? "…" : topics.length}
        </span>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-2.5">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      ) : topics.length === 0 ? (
        <div className="flex flex-col items-center gap-2 border border-dashed border-border bg-background px-4 py-8 text-center">
          <FolderKanban className="size-6 text-muted-foreground" aria-hidden="true" />
          <p className="text-xs font-medium text-muted-foreground">
            No topics created yet. Create your first topic to start publishing quizzes.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-border border border-border bg-background">
          {topics.map((topic) => (
            <li
              key={topic.id}
              className="flex items-start justify-between gap-3 px-4 py-3 transition-colors duration-100 hover:bg-muted/50"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-semibold text-foreground">
                    {topic.name}
                  </span>
                </div>
                <span className="block truncate font-mono text-xs text-muted-foreground">
                  /{topic.slug}
                </span>
                {topic.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                    {topic.description}
                  </p>
                )}
              </div>

              <Link
                href={`/quizzes?topic=${encodeURIComponent(topic.slug)}`}
                className="inline-flex shrink-0 items-center gap-1 border border-border bg-card px-2 py-1 font-mono text-xs tabular-nums text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {topic.quizCount} {topic.quizCount === 1 ? "quiz" : "quizzes"}
                <ArrowUpRight className="size-3" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
