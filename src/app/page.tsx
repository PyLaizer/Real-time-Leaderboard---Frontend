import * as React from "react";
import { LeaderboardDashboard } from "@/components/leaderboard/leaderboard-dashboard";
import { Skeleton } from "@/components/ui/skeleton";

function DashboardFallback() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-8 sm:px-6 lg:px-8">
      <Skeleton className="h-72 w-full" />
      <div className="flex flex-col gap-6">
        <Skeleton className="h-10 w-full" />
        <div className="grid grid-cols-1 items-end gap-6 md:grid-cols-3">
          <Skeleton className="h-[184px]" />
          <Skeleton className="h-[224px]" />
          <Skeleton className="h-[144px]" />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Skeleton className="h-96 lg:col-span-8" />
          <Skeleton className="h-80 lg:col-span-4" />
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <React.Suspense fallback={<DashboardFallback />}>
      <LeaderboardDashboard />
    </React.Suspense>
  );
}
