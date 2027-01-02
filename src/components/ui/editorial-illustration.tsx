"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "cn";

export type EditorialIllustrationVariant =
  "not-found" | "restricted" | "podium-empty" | "catalog-empty" | "history-empty" | "reports-empty";

interface EditorialIllustrationProps {
  variant: EditorialIllustrationVariant;
  className?: string;
}

/**
 * Custom Swiss Editorial Precision vector illustrations for 404, 403, and
 * empty/zero-state panels across RankPulse.
 * Crisp 0px geometry, semantic Cobalt/Emerald/Gold/Crimson accents, Light & Dark
 * theme aware, and respects `prefers-reduced-motion`.
 */
export function EditorialIllustration({ variant, className }: EditorialIllustrationProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={cn("inline-flex items-center justify-center", className)}
    >
      {variant === "not-found" && <NotFoundSvg reduced={Boolean(prefersReducedMotion)} />}
      {variant === "restricted" && <RestrictedSvg reduced={Boolean(prefersReducedMotion)} />}
      {variant === "podium-empty" && <PodiumEmptySvg reduced={Boolean(prefersReducedMotion)} />}
      {variant === "catalog-empty" && <CatalogEmptySvg reduced={Boolean(prefersReducedMotion)} />}
      {variant === "history-empty" && <HistoryEmptySvg reduced={Boolean(prefersReducedMotion)} />}
      {variant === "reports-empty" && <ReportsEmptySvg reduced={Boolean(prefersReducedMotion)} />}
    </motion.div>
  );
}

function NotFoundSvg({ reduced }: { reduced: boolean }) {
  return (
    <svg viewBox="0 0 220 110" fill="none" className="h-24 w-auto sm:h-28">
      {/* Precision grid frame */}
      <rect
        x="8"
        y="8"
        width="204"
        height="94"
        className="fill-card stroke-border"
        strokeWidth="1.25"
      />
      <g className="stroke-border" strokeWidth="1" opacity="0.6">
        <line x1="8" y1="39" x2="212" y2="39" strokeDasharray="3 3" />
        <line x1="8" y1="71" x2="212" y2="71" strokeDasharray="3 3" />
        <line x1="76" y1="8" x2="76" y2="102" strokeDasharray="3 3" />
        <line x1="144" y1="8" x2="144" y2="102" strokeDasharray="3 3" />
      </g>

      {/* Corner registration brackets */}
      <path
        d="M14 22V14H22M198 14H206V22M206 88V96H198M22 96H14V88"
        stroke="#2563EB"
        strokeWidth="1.75"
      />

      {/* Disconnected ECG pulse left segment */}
      <motion.path
        d="M 22 55 L 54 55 L 64 32 L 74 74 L 84 46 L 92 55"
        stroke="#2563EB"
        strokeWidth="2.25"
        strokeLinecap="square"
        initial={reduced ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      />

      {/* Broken signal gap + off-grid X marker */}
      <g stroke="#DC2626" strokeWidth="2">
        <line x1="103" y1="47" x2="119" y2="63" />
        <line x1="119" y1="47" x2="103" y2="63" />
      </g>
      <rect
        x="98"
        y="42"
        width="26"
        height="26"
        stroke="#DC2626"
        strokeOpacity="0.45"
        strokeWidth="1.25"
        fill="#DC2626"
        fillOpacity="0.08"
      />

      {/* Flatline right segment */}
      <line
        x1="132"
        y1="55"
        x2="198"
        y2="55"
        stroke="currentColor"
        className="text-muted-foreground"
        strokeWidth="1.75"
        strokeDasharray="4 4"
        opacity="0.65"
      />

      {/* Coordinate tag */}
      <rect
        x="148"
        y="18"
        width="48"
        height="16"
        fill="#2563EB"
        fillOpacity="0.12"
        stroke="#2563EB"
        strokeOpacity="0.45"
      />
      <text
        x="172"
        y="29"
        textAnchor="middle"
        className="fill-primary font-mono text-[9px] font-bold"
      >
        ERR 404
      </text>
    </svg>
  );
}

function RestrictedSvg({ reduced }: { reduced: boolean }) {
  return (
    <svg viewBox="0 0 180 108" fill="none" className="h-24 w-auto">
      {/* Outer architectural gate */}
      <rect
        x="10"
        y="10"
        width="160"
        height="88"
        className="fill-card stroke-border"
        strokeWidth="1.25"
      />
      {/* Top hazard accent bar */}
      <rect x="10" y="10" width="160" height="4" fill="#DC2626" />

      {/* Subtle blueprint grid */}
      <g className="stroke-border" strokeWidth="1" opacity="0.55">
        <line x1="10" y1="54" x2="170" y2="54" strokeDasharray="2 4" />
        <line x1="90" y1="14" x2="90" y2="98" strokeDasharray="2 4" />
      </g>

      {/* Geometric Hex/Shield Vault */}
      <motion.polygon
        points="90,22 122,36 122,68 90,86 58,68 58,36"
        fill="#DC2626"
        fillOpacity="0.09"
        stroke="#DC2626"
        strokeWidth="1.75"
        initial={reduced ? false : { scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        style={{ transformOrigin: "90px 54px" }}
      />

      {/* Sharp padlock silhouette */}
      <path
        d="M80 51V44C80 38.5 84.5 34 90 34C95.5 34 100 38.5 100 44V51"
        stroke="#DC2626"
        strokeWidth="2.25"
      />
      <rect
        x="75"
        y="51"
        width="30"
        height="22"
        className="fill-card"
        stroke="#DC2626"
        strokeWidth="2"
      />
      <rect x="88" y="58" width="4" height="8" fill="#DC2626" />

      {/* Side clearance indicators */}
      <rect
        x="22"
        y="48"
        width="20"
        height="12"
        fill="#F59E0B"
        fillOpacity="0.14"
        stroke="#F59E0B"
        strokeOpacity="0.5"
      />
      <rect
        x="138"
        y="48"
        width="20"
        height="12"
        fill="#DC2626"
        fillOpacity="0.14"
        stroke="#DC2626"
        strokeOpacity="0.5"
      />
    </svg>
  );
}

function PodiumEmptySvg({ reduced }: { reduced: boolean }) {
  return (
    <svg viewBox="0 0 180 96" fill="none" className="h-20 w-auto">
      {/* Baseline */}
      <line x1="12" y1="84" x2="168" y2="84" className="stroke-border" strokeWidth="1.5" />

      {/* #2 Silver outline */}
      <rect
        x="24"
        y="48"
        width="40"
        height="36"
        fill="#94A3B8"
        fillOpacity="0.1"
        stroke="#94A3B8"
        strokeWidth="1.25"
        strokeDasharray="4 3"
      />
      <text
        x="44"
        y="70"
        textAnchor="middle"
        className="fill-muted-foreground font-mono text-[10px] font-bold"
      >
        #02
      </text>

      {/* #1 Gold center outline */}
      <rect
        x="70"
        y="30"
        width="40"
        height="54"
        fill="#F59E0B"
        fillOpacity="0.12"
        stroke="#F59E0B"
        strokeWidth="1.5"
      />
      <rect x="70" y="30" width="40" height="3" fill="#F59E0B" />
      <text
        x="90"
        y="61"
        textAnchor="middle"
        fill="#F59E0B"
        className="font-mono text-[11px] font-bold"
      >
        #01
      </text>

      {/* Floating Gold Crown Beacon */}
      <motion.polygon
        points="82,22 86,13 90,19 94,13 98,22"
        fill="#F59E0B"
        animate={reduced ? undefined : { y: [0, -3, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* #3 Bronze outline */}
      <rect
        x="116"
        y="56"
        width="40"
        height="28"
        fill="#D97706"
        fillOpacity="0.1"
        stroke="#D97706"
        strokeWidth="1.25"
        strokeDasharray="4 3"
      />
      <text
        x="136"
        y="74"
        textAnchor="middle"
        className="fill-muted-foreground font-mono text-[10px] font-bold"
      >
        #03
      </text>
    </svg>
  );
}

function CatalogEmptySvg({ reduced }: { reduced: boolean }) {
  return (
    <svg viewBox="0 0 180 96" fill="none" className="h-20 w-auto">
      {/* Stacked geometric quiz blueprint cards */}
      <rect
        x="38"
        y="12"
        width="104"
        height="62"
        className="fill-muted stroke-border"
        strokeWidth="1.25"
        strokeDasharray="3 3"
      />
      <rect
        x="30"
        y="20"
        width="104"
        height="62"
        className="fill-card stroke-border"
        strokeWidth="1.5"
      />
      {/* Top Cobalt accent bar */}
      <rect x="30" y="20" width="104" height="3" fill="#2563EB" />

      {/* Code brackets emblem */}
      <motion.g
        stroke="#2563EB"
        strokeWidth="2"
        strokeLinecap="square"
        initial={reduced ? false : { opacity: 0.4 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <polyline points="68,44 60,52 68,60" />
        <polyline points="96,44 104,52 96,60" />
        <line x1="86" y1="42" x2="78" y2="62" stroke="#10B981" />
      </motion.g>

      {/* Corner filter indicator */}
      <rect
        x="122"
        y="64"
        width="28"
        height="18"
        fill="#F59E0B"
        fillOpacity="0.16"
        stroke="#F59E0B"
        strokeWidth="1.25"
      />
      <text
        x="136"
        y="76"
        textAnchor="middle"
        fill="#D97706"
        className="font-mono text-[9px] font-bold"
      >
        0
      </text>
    </svg>
  );
}

function HistoryEmptySvg({ reduced }: { reduced: boolean }) {
  return (
    <svg viewBox="0 0 180 88" fill="none" className="h-20 w-auto">
      <rect
        x="12"
        y="10"
        width="156"
        height="68"
        className="fill-card stroke-border"
        strokeWidth="1.25"
      />
      {/* Grid */}
      <line x1="12" y1="44" x2="168" y2="44" className="stroke-border" strokeDasharray="3 3" />
      <line
        x1="64"
        y1="10"
        x2="64"
        y2="78"
        className="stroke-border"
        strokeDasharray="2 4"
        opacity="0.6"
      />
      <line
        x1="116"
        y1="10"
        x2="116"
        y2="78"
        className="stroke-border"
        strokeDasharray="2 4"
        opacity="0.6"
      />

      {/* Ready flatline pulse */}
      <line x1="24" y1="44" x2="132" y2="44" stroke="#2563EB" strokeWidth="2" opacity="0.7" />
      <motion.rect
        x="136"
        y="38"
        width="12"
        height="12"
        fill="#10B981"
        animate={reduced ? undefined : { opacity: [1, 0.25, 1] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
      />
      <text x="36" y="26" className="fill-muted-foreground font-mono text-[8px] font-semibold">
        AWAITING FIRST RUN
      </text>
    </svg>
  );
}

function ReportsEmptySvg({ reduced }: { reduced: boolean }) {
  return (
    <svg viewBox="0 0 180 92" fill="none" className="h-20 w-auto">
      {/* Axes */}
      <polyline points="20,16 20,76 164,76" className="stroke-border" strokeWidth="1.5" />
      {/* Target dashed guide */}
      <line
        x1="20"
        y1="36"
        x2="160"
        y2="36"
        stroke="#2563EB"
        strokeOpacity="0.35"
        strokeDasharray="4 4"
      />

      {/* Ghost chart bars */}
      <rect
        x="34"
        y="54"
        width="20"
        height="22"
        fill="#2563EB"
        fillOpacity="0.1"
        stroke="#2563EB"
        strokeOpacity="0.4"
        strokeDasharray="3 2"
      />
      <rect
        x="66"
        y="40"
        width="20"
        height="36"
        fill="#10B981"
        fillOpacity="0.1"
        stroke="#10B981"
        strokeOpacity="0.4"
        strokeDasharray="3 2"
      />
      <rect
        x="98"
        y="48"
        width="20"
        height="28"
        fill="#F59E0B"
        fillOpacity="0.1"
        stroke="#F59E0B"
        strokeOpacity="0.4"
        strokeDasharray="3 2"
      />
      <rect
        x="130"
        y="60"
        width="20"
        height="16"
        fill="#8B5CF6"
        fillOpacity="0.1"
        stroke="#8B5CF6"
        strokeOpacity="0.4"
        strokeDasharray="3 2"
      />

      {/* Subtle sweep line */}
      {!reduced && (
        <motion.line
          x1="24"
          y1="20"
          x2="24"
          y2="74"
          stroke="#2563EB"
          strokeWidth="1.5"
          strokeOpacity="0.45"
          animate={{ x: [0, 134, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
    </svg>
  );
}
