"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "cn";

interface RankUpIllustrationProps {
  className?: string;
  variant?: "login" | "register";
}

/**
 * Geometric Rank-Up Climbing illustration for `/login` and `/register`.
 * Swiss Editorial Precision: 0px sharp geometry, stepped Bronze -> Silver -> Gold
 * podium bars, animated ascending telemetry trajectory, and pulsing #01 beacon.
 */
export function RankUpIllustration({ className, variant = "login" }: RankUpIllustrationProps) {
  const prefersReducedMotion = useReducedMotion();
  const uid = React.useId().replace(/:/g, "");
  const trajectoryGradId = `rp-traj-${uid}`;
  const goldFillId = `rp-gold-${uid}`;
  const silverFillId = `rp-silver-${uid}`;
  const bronzeFillId = `rp-bronze-${uid}`;

  const badgeLabel = variant === "register" ? "NEW CHALLENGER" : "LIVE TRAJECTORY";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative overflow-hidden border border-border bg-card/85 p-3 backdrop-blur-[2px]",
        className,
      )}
    >
      {/* Top telemetry header strip */}
      <div className="mb-2 flex items-center justify-between border-b border-border/70 pb-1.5 font-mono text-[10px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-pulse-live" />
          {badgeLabel}
        </span>
        <span className="text-primary tabular-nums">#03 → #02 → #01</span>
      </div>

      <svg
        viewBox="0 0 360 156"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full"
      >
        <defs>
          <linearGradient
            id={trajectoryGradId}
            x1="24"
            y1="126"
            x2="316"
            y2="24"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="52%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>

          <linearGradient
            id={bronzeFillId}
            x1="78"
            y1="98"
            x2="78"
            y2="144"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#D97706" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#D97706" stopOpacity="0.08" />
          </linearGradient>

          <linearGradient
            id={silverFillId}
            x1="178"
            y1="74"
            x2="178"
            y2="144"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#94A3B8" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.1" />
          </linearGradient>

          <linearGradient
            id={goldFillId}
            x1="278"
            y1="42"
            x2="278"
            y2="144"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* Architectural Swiss Grid */}
        <g stroke="currentColor" className="text-border" strokeWidth="1" opacity="0.65">
          <line x1="16" y1="36" x2="344" y2="36" strokeDasharray="2 4" />
          <line x1="16" y1="72" x2="344" y2="72" strokeDasharray="2 4" />
          <line x1="16" y1="108" x2="344" y2="108" strokeDasharray="2 4" />
          <line x1="16" y1="144" x2="344" y2="144" />
        </g>

        {/* Stepped #3 Bronze Podium Block */}
        <motion.g
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08, ease: "easeOut" }}
        >
          <rect
            x="44"
            y="98"
            width="68"
            height="46"
            fill={`url(#${bronzeFillId})`}
            stroke="#D97706"
            strokeOpacity="0.55"
            strokeWidth="1.25"
          />
          <rect x="44" y="98" width="68" height="3" fill="#D97706" />
          <text
            x="78"
            y="125"
            textAnchor="middle"
            className="fill-foreground font-mono text-[11px] font-bold"
            opacity="0.85"
          >
            #03
          </text>
        </motion.g>

        {/* Stepped #2 Silver Podium Block */}
        <motion.g
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.16, ease: "easeOut" }}
        >
          <rect
            x="144"
            y="74"
            width="68"
            height="70"
            fill={`url(#${silverFillId})`}
            stroke="#94A3B8"
            strokeOpacity="0.65"
            strokeWidth="1.25"
          />
          <rect x="144" y="74" width="68" height="3" fill="#94A3B8" />
          <text
            x="178"
            y="113"
            textAnchor="middle"
            className="fill-foreground font-mono text-[11px] font-bold"
            opacity="0.9"
          >
            #02
          </text>
        </motion.g>

        {/* Stepped #1 Gold Championship Block + Crimson Accent */}
        <motion.g
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.24, ease: "easeOut" }}
        >
          <rect
            x="244"
            y="42"
            width="68"
            height="102"
            fill={`url(#${goldFillId})`}
            stroke="#F59E0B"
            strokeOpacity="0.8"
            strokeWidth="1.5"
          />
          <rect x="244" y="42" width="68" height="4" fill="#F59E0B" />
          {/* Miniature Championship Pennant */}
          <polygon points="266,46 290,46 290,62 278,68 266,62" fill="#DC2626" />
          <text
            x="278"
            y="59"
            textAnchor="middle"
            fill="#FFFFFF"
            className="font-mono text-[9px] font-bold"
          >
            #01
          </text>
          <text
            x="278"
            y="108"
            textAnchor="middle"
            className="fill-foreground font-mono text-[10px] font-semibold"
            opacity="0.85"
          >
            PEAK
          </text>
        </motion.g>

        {/* Ascending Pulse Trajectory Line */}
        <motion.path
          d="M 24 128 L 58 128 L 78 86 L 128 86 L 178 60 L 222 60 L 242 26 L 278 26 L 326 16"
          stroke={`url(#${trajectoryGradId})`}
          strokeWidth="2.25"
          strokeLinecap="square"
          strokeLinejoin="miter"
          initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.4 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.05, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Waypoint Nodes */}
        <motion.rect
          x="74.5"
          y="82.5"
          width="7"
          height="7"
          fill="#2563EB"
          initial={prefersReducedMotion ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.25, delay: 0.5 }}
        />
        <motion.rect
          x="174.5"
          y="56.5"
          width="7"
          height="7"
          fill="#10B981"
          initial={prefersReducedMotion ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.25, delay: 0.7 }}
        />

        {/* Pulsing #1 Target Beacon */}
        {!prefersReducedMotion && (
          <motion.rect
            x="271"
            y="19"
            width="14"
            height="14"
            stroke="#F59E0B"
            strokeWidth="1.5"
            initial={{ opacity: 0.8, scale: 0.8 }}
            animate={{ opacity: [0.85, 0, 0.85], scale: [0.85, 1.45, 0.85] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "278px 26px" }}
          />
        )}
        <rect x="274" y="22" width="8" height="8" fill="#F59E0B" />

        {/* Delta Callout Tag */}
        <motion.g
          initial={prefersReducedMotion ? false : { opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, delay: 0.85, ease: "easeOut" }}
        >
          <rect
            x="196"
            y="12"
            width="52"
            height="18"
            fill="#10B981"
            fillOpacity="0.14"
            stroke="#10B981"
            strokeOpacity="0.5"
            strokeWidth="1"
          />
          <text
            x="222"
            y="24"
            textAnchor="middle"
            className="fill-pulse-live font-mono text-[9px] font-bold"
          >
            +180 PTS
          </text>
        </motion.g>
      </svg>
    </div>
  );
}
