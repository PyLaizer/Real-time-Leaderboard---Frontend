import type { Metadata } from "next";
import * as React from "react";
import { PublicPlayerView } from "@/components/players/public-player-view";
import { Skeleton } from "@/components/ui/skeleton";
import { decodePathSegment } from "@/lib/format";

interface PlayerPageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: PlayerPageProps): Promise<Metadata> {
  const { username } = await params;
  return {
    title: `@${decodePathSegment(username)}`,
  };
}

async function PlayerPageContent({ params }: PlayerPageProps) {
  const { username } = await params;
  return <PublicPlayerView username={username} />;
}

function PlayerPageFallback() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <Skeleton className="h-32 w-full rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-28 rounded-xl" />
        <Skeleton className="h-28 rounded-xl" />
        <Skeleton className="h-28 rounded-xl" />
        <Skeleton className="h-28 rounded-xl" />
      </div>
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}

export default function PlayerPage({ params }: PlayerPageProps) {
  return (
    <React.Suspense fallback={<PlayerPageFallback />}>
      <PlayerPageContent params={params} />
    </React.Suspense>
  );
}
