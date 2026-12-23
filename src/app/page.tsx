import Link from "next/link";
import { cn } from "cn";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="dot-grid-bg rounded-xl border border-border bg-card p-8 sm:p-12">
        <div className="max-w-2xl space-y-5">
          <span className="inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 text-[11px] font-semibold tracking-widest text-muted-foreground uppercase">
            Real-Time Competitive Coding Arena
          </span>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Code Fast. Climb Live.</h1>
          <p className="text-base text-muted-foreground">
            Server-graded coding quizzes with speed bonuses, tie-breaking precision, and instant
            WebSocket rank updates. The full Live Arena & Top-3 Podium arrives in Stage F2.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/register"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-10 gap-2 px-5 font-semibold",
              )}
            >
              Get Started
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/profile"
              className={cn(buttonVariants({ variant: "outline" }), "h-10 px-5 font-semibold")}
            >
              My Profile
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
