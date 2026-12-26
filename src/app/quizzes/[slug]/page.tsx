import type { Metadata } from "next";
import * as React from "react";
import { QuizArenaView } from "@/components/quizzes/quiz-arena-view";
import { Skeleton } from "@/components/ui/skeleton";
import { decodePathSegment } from "@/lib/format";

interface QuizPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: QuizPageProps): Promise<Metadata> {
  const { slug } = await params;
  const label = decodePathSegment(slug)
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  return {
    title: label || "Quiz Arena",
  };
}

async function QuizPageContent({ params }: QuizPageProps) {
  const { slug } = await params;
  return <QuizArenaView key={slug} slug={slug} />;
}

function QuizPageFallback() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Skeleton className="h-6 w-32" />
      <Skeleton className="h-96 w-full" />
    </div>
  );
}

export default function QuizPage({ params }: QuizPageProps) {
  return (
    <React.Suspense fallback={<QuizPageFallback />}>
      <QuizPageContent params={params} />
    </React.Suspense>
  );
}
