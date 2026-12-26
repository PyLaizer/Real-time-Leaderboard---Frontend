import type { Metadata } from "next";
import * as React from "react";
import { QuizCatalog } from "@/components/quizzes/quiz-catalog";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Quizzes",
};

function QuizCatalogFallback() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-10 w-full" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <Skeleton key={idx} className="h-56 w-full" />
        ))}
      </div>
    </div>
  );
}

export default function QuizzesPage() {
  return (
    <React.Suspense fallback={<QuizCatalogFallback />}>
      <QuizCatalog />
    </React.Suspense>
  );
}
