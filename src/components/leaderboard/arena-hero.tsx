"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "cn";
import { ArrowRight, Radio } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "motion/react";
import { buttonVariants } from "@/components/ui/button";
import { formatDelta, formatRank } from "@/lib/format";
import { useSocket } from "@/providers/socket-provider";

export interface LiveActivityEvent {
  id: string;
  username: string;
  displayName: string;
  scoreDelta: number;
  newRank: number | null;
  scopeLabel: string;
  updatedAt: string;
}

interface ArenaHeroProps {
  totalPlayers: number;
  topicsCount: number;
  liveEvents: LiveActivityEvent[];
  onBrowseTopics?: () => void;
}

function formatRelativeSeconds(iso: string, nowMs: number): string {
  if (nowMs === 0) {
    return "just now";
  }
  const diffSec = Math.max(0, Math.floor((nowMs - new Date(iso).getTime()) / 1000));
  if (diffSec < 5) {
    return "just now";
  }
  if (diffSec < 60) {
    return `${diffSec}s ago`;
  }
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) {
    return `${mins}m ago`;
  }
  return `${Math.floor(mins / 60)}h ago`;
}

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = React.useState(value);
  const prevRef = React.useRef(value);

  React.useEffect(() => {
    const startValue = prevRef.current;
    prevRef.current = value;
    if (startValue === value) {
      return;
    }
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      const reducedFrameId = window.requestAnimationFrame(() => setDisplay(value));
      return () => window.cancelAnimationFrame(reducedFrameId);
    }

    const duration = 450;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(startValue + (value - startValue) * eased));
      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [value]);

  return <>{display.toLocaleString("en-US")}</>;
}

export function ArenaHero({
  totalPlayers,
  topicsCount,
  liveEvents,
  onBrowseTopics,
}: ArenaHeroProps) {
  const { isConnected } = useSocket();
  const [nowMs, setNowMs] = React.useState(0);
  const [isPointerInside, setIsPointerInside] = React.useState(false);

  const mouseX = useMotionValue(-999);
  const mouseY = useMotionValue(-999);
  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 28, mass: 0.4 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 28, mass: 0.4 });

  const spotlightBackground = useMotionTemplate`radial-gradient(420px circle at ${smoothX}px ${smoothY}px, var(--hero-spotlight-core) 0%, var(--hero-spotlight-mid) 45%, transparent 75%)`;

  function handlePointerMove(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set(event.clientX - rect.left);
    mouseY.set(event.clientY - rect.top);
    if (!isPointerInside) {
      setIsPointerInside(true);
    }
  }

  function handlePointerLeave() {
    setIsPointerInside(false);
  }

  React.useEffect(() => {
    if (liveEvents.length === 0) {
      return;
    }
    const timer = window.setInterval(() => setNowMs(Date.now()), 5_000);
    return () => window.clearInterval(timer);
  }, [liveEvents.length]);

  return (
    <section
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="hero-ambient-bg relative overflow-hidden border border-border bg-card p-6 sm:p-8"
    >
      {/* Interactive Cursor-Tracking Cobalt -> Emerald Spotlight */}
      <motion.div
        aria-hidden="true"
        style={{ background: spotlightBackground }}
        animate={{ opacity: isPointerInside ? 1 : 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="pointer-events-none absolute inset-0 z-0 motion-reduce:hidden"
      />

      <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        {/* Left Column (7 cols) */}
        <div className="flex flex-col items-start gap-4 lg:col-span-7">
          <span className="inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            Real-Time Competitive Coding Arena
          </span>

          <h1 className="font-heading text-4xl leading-[1.08] font-bold tracking-tight text-balance text-foreground sm:text-[44px] sm:leading-[48px]">
            Code Fast. Climb Live.
          </h1>

          <p className="max-w-prose text-[15px] leading-[22px] text-pretty text-muted-foreground">
            Server-graded coding quizzes with speed bonuses, tie-breaking precision, and instant
            live rank updates across global and per-topic leaderboards.
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Link
              href="/quizzes"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-10 gap-2 px-4 font-semibold",
              )}
            >
              Start a Coding Quiz
              <ArrowRight className="size-4" />
            </Link>

            <button
              type="button"
              onClick={onBrowseTopics}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 bg-card px-4 font-semibold",
              )}
            >
              Browse Topics
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 font-mono text-xs text-muted-foreground tabular-nums">
            <span>
              <AnimatedNumber value={totalPlayers} /> Ranked Coders
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <AnimatedNumber value={topicsCount} /> {topicsCount === 1 ? "Topic" : "Topics"}
            </span>
            <span aria-hidden="true">·</span>
            <span className={cn(isConnected && "text-pulse-live")}>
              {isConnected ? "Real-Time Sync Active" : "Syncing Live Feed"}
            </span>
          </div>
        </div>

        {/* Right Column (5 cols): Live Rank Activity Telemetry Card */}
        <div className="lg:col-span-5">
          <div
            className={cn(
              "overflow-hidden border bg-background transition-colors duration-300",
              liveEvents.length > 0 ? "border-pulse-live/50" : "border-border",
            )}
          >
            <div className="flex items-center justify-between border-b border-border bg-muted px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="relative flex size-2" aria-hidden="true">
                  {isConnected && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pulse-live opacity-60" />
                  )}
                  <span
                    className={cn(
                      "relative inline-flex size-2 rounded-full",
                      isConnected ? "bg-pulse-live" : "bg-warning",
                    )}
                  />
                </span>
                <span className="text-xs font-semibold tracking-[0.08em] text-foreground uppercase">
                  Live Rank Activity
                </span>
              </div>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {isConnected ? "LIVE STREAM" : "CONNECTING"}
              </span>
            </div>

            {liveEvents.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 px-4 py-8 text-center">
                <Radio
                  className={cn(
                    "size-5",
                    isConnected ? "animate-pulse text-pulse-live" : "text-muted-foreground/60",
                  )}
                  aria-hidden="true"
                />
                <p className="text-xs font-medium text-foreground">
                  Listening for live quiz finishes
                </p>
                <p className="max-w-xs font-mono text-[11px] text-muted-foreground">
                  Score deltas and rank jumps appear here the instant a player submits.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border" aria-live="polite">
                <AnimatePresence initial={false}>
                  {liveEvents.slice(0, 4).map((event) => (
                    <motion.li
                      key={event.id}
                      initial={{ opacity: 0, y: -12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="flex items-center justify-between gap-2 px-4 py-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-1.5 font-mono text-xs">
                        <Link
                          href={`/players/${encodeURIComponent(event.username)}`}
                          className="truncate font-medium text-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          @{event.username}
                        </Link>
                        <span className="shrink-0 bg-pulse-lime px-1.5 py-0.5 text-[11px] font-medium text-pulse-lime-foreground tabular-nums">
                          {formatDelta(event.scoreDelta)}
                        </span>
                        <span className="truncate text-muted-foreground">
                          → {event.newRank ? formatRank(event.newRank) : ""} {event.scopeLabel}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
                        {formatRelativeSeconds(event.updatedAt, nowMs)}
                      </span>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
