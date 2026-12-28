import * as React from "react";
import type { Metadata } from "next";
import { ReportsView } from "@/components/reports/reports-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Reports & Analytics — RankPulse",
  description:
    "Explore historical top players, topic performance summaries, personal telemetry, and CSV exports.",
};

function ReportsLoadingFallback() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-10 w-80" />
      <Skeleton className="h-96 w-full" />
    </div>
  );
}

export default function ReportsPage() {
  return (
    <React.Suspense fallback={<ReportsLoadingFallback />}>
      <ReportsView />
    </React.Suspense>
  );
}
