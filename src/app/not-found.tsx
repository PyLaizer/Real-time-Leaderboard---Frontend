import Link from "next/link";
import { cn } from "cn";
import { ArrowLeft, Compass } from "lucide-react";
import { AmbientHeroSurface } from "@/components/ui/ambient-hero-surface";
import { buttonVariants } from "@/components/ui/button";
import { EditorialIllustration } from "@/components/ui/editorial-illustration";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-16 sm:px-6 sm:py-24">
      <AmbientHeroSurface
        aria-label="Page not found"
        className="w-full p-8 text-center sm:p-12"
        contentClassName="flex flex-col items-center gap-6"
      >
        <EditorialIllustration variant="not-found" />

        <div className="inline-flex items-center gap-2 border border-border bg-muted px-3 py-1 font-mono text-xs font-semibold tracking-widest text-muted-foreground uppercase tabular-nums">
          <Compass className="size-3.5 text-primary" aria-hidden="true" />
          404 · Route Not Found
        </div>

        <div className="flex max-w-lg flex-col gap-2">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            This arena page doesn&apos;t exist.
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
            The leaderboard, quiz, or player profile you requested may have moved or the URL may
            contain a typo.
          </p>
        </div>

        <div className="flex w-full flex-col items-stretch justify-center gap-3 pt-2 sm:w-auto sm:flex-row sm:items-center">
          <Link
            href="/"
            className={cn(buttonVariants({ variant: "default" }), "gap-1.5 font-semibold")}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Leaderboard
          </Link>
          <Link
            href="/quizzes"
            className={cn(buttonVariants({ variant: "outline" }), "font-semibold")}
          >
            Browse Quizzes
          </Link>
        </div>
      </AmbientHeroSurface>
    </div>
  );
}
