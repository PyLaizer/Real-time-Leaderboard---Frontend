import Link from "next/link";
import { BrandLogo } from "./brand-logo";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-card/60">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <BrandLogo />
          <span aria-hidden="true" className="text-border">
            |
          </span>
          <span className="font-mono">Real-Time Competitive Coding Arena</span>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-4">
          <Link href="/" className="transition-colors hover:text-foreground">
            Leaderboard
          </Link>
          <Link href="/quizzes" className="transition-colors hover:text-foreground">
            Quizzes
          </Link>
          <Link href="/reports" className="transition-colors hover:text-foreground">
            Reports
          </Link>
          <Link href="/profile" className="transition-colors hover:text-foreground">
            Profile
          </Link>
        </nav>
      </div>
    </footer>
  );
}
