import { cn } from "cn";
import type { Difficulty } from "@/types/api";

const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  EASY: "border-pulse-live/30 bg-pulse-live/15 text-foreground",
  MEDIUM: "border-warning/35 bg-warning/15 text-foreground",
  HARD: "border-destructive/35 bg-destructive/15 text-destructive",
};

export function DifficultyBadge({
  difficulty,
  className,
}: {
  difficulty: Difficulty;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm border px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider uppercase",
        DIFFICULTY_STYLES[difficulty],
        className,
      )}
    >
      {difficulty}
    </span>
  );
}
