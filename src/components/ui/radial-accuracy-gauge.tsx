"use client";

import { cn } from "cn";
import { motion, useReducedMotion } from "motion/react";

interface RadialAccuracyGaugeProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function RadialAccuracyGauge({
  percent,
  size = 56,
  strokeWidth = 5,
  className,
}: RadialAccuracyGaugeProps) {
  const prefersReduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference * (1 - clamped / 100);

  const strokeColorClass =
    clamped >= 80 ? "stroke-pulse-live" : clamped >= 50 ? "stroke-primary" : "stroke-warning";

  return (
    <div
      role="img"
      aria-label={`${clamped.toFixed(1)}% accuracy gauge`}
      style={{ width: size, height: size }}
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-muted"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="butt"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: prefersReduced ? targetOffset : circumference }}
          animate={{ strokeDashoffset: targetOffset }}
          transition={{ duration: 0.75, ease: [0.2, 0, 0, 1] }}
          className={strokeColorClass}
        />
      </svg>
      <span className="absolute font-mono text-[11px] font-bold text-foreground tabular-nums">
        {Math.round(clamped)}%
      </span>
    </div>
  );
}
