"use client";

import * as React from "react";
import { cn } from "cn";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";

interface AmbientHeroSurfaceProps {
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  /** Set to false to keep the dot-grid and mouse-tracking spotlight without the ambient color wash. */
  ambientGradient?: boolean;
  "aria-label"?: string;
}

export function AmbientHeroSurface({
  children,
  className,
  contentClassName,
  ambientGradient = true,
  "aria-label": ariaLabel,
}: AmbientHeroSurfaceProps) {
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

  return (
    <section
      aria-label={ariaLabel}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "relative overflow-hidden border border-border",
        ambientGradient ? "hero-ambient-bg bg-card" : "dot-grid-bg bg-muted/40 dark:bg-muted/30",
        className,
      )}
    >
      <motion.div
        aria-hidden="true"
        style={{ background: spotlightBackground }}
        animate={{ opacity: isPointerInside ? 1 : 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="pointer-events-none absolute inset-0 z-0 motion-reduce:hidden"
      />
      <div className={cn("relative z-10", contentClassName)}>{children}</div>
    </section>
  );
}
