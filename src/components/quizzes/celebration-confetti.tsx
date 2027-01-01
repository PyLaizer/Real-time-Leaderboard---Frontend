"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

interface ConfettiPiece {
  id: number;
  startX: number;
  dx: number;
  peakY: number;
  endY: number;
  rotate: number;
  color: string;
  width: number;
  height: number;
  delay: number;
  duration: number;
}

const CONFETTI_COLORS = [
  "#2563EB",
  "#F59E0B",
  "#10B981",
  "#84CC16",
  "#F43F5E",
  "#7C3AED",
  "#06B6D4",
];

// 64 deterministic geometric confetti pieces across two staggered celebratory waves.
const PIECES: ConfettiPiece[] = Array.from({ length: 64 }, (_, idx) => {
  const wave = idx < 36 ? 0 : 1;
  const localIdx = wave === 0 ? idx : idx - 36;
  const waveCount = wave === 0 ? 36 : 28;
  const spreadRatio = localIdx / Math.max(1, waveCount - 1) - 0.5; // -0.5 .. +0.5
  const startX = spreadRatio * 220;
  const dx = startX + spreadRatio * 460 + (((idx * 53) % 90) - 45);
  const peakY = -(30 + ((idx * 31) % 95));
  const endY = 260 + ((idx * 47) % 220);
  const isRibbon = idx % 3 !== 0;
  const baseSize = idx % 4 === 0 ? 10 : idx % 2 === 0 ? 8 : 7;

  return {
    id: idx,
    startX,
    dx,
    peakY,
    endY,
    rotate: (idx % 2 === 0 ? 1 : -1) * (240 + ((idx * 67) % 360)),
    color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
    width: isRibbon ? Math.round(baseSize * 1.75) : baseSize,
    height: isRibbon ? Math.round(baseSize * 0.55) : baseSize,
    delay: (wave === 0 ? 0 : 0.6) + (localIdx % 9) * 0.055,
    duration: 3.1 + ((idx * 19) % 11) * 0.1,
  };
});

export function CelebrationConfetti({ active }: { active: boolean }) {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = React.useState(active);

  React.useEffect(() => {
    if (!active || prefersReduced) {
      return;
    }
    const timer = window.setTimeout(() => setVisible(false), 5400);
    return () => window.clearTimeout(timer);
  }, [active, prefersReduced]);

  if (!active || !visible || prefersReduced) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-6 z-20 flex justify-center overflow-visible"
    >
      <div className="relative size-0">
        {PIECES.map((piece) => (
          <motion.span
            key={piece.id}
            initial={{ x: piece.startX, y: 0, scale: 0.35, opacity: 0, rotate: 0 }}
            animate={{
              x: [piece.startX, (piece.startX + piece.dx) * 0.55, piece.dx],
              y: [0, piece.peakY, piece.endY],
              scale: [0.35, 1.1, 0.95],
              opacity: [0, 1, 1, 0],
              rotate: piece.rotate,
            }}
            transition={{
              duration: piece.duration,
              delay: piece.delay,
              times: [0, 0.22, 0.78, 1],
              ease: [0.16, 0.88, 0.32, 1],
            }}
            style={{
              backgroundColor: piece.color,
              width: piece.width,
              height: piece.height,
            }}
            className="absolute block"
          />
        ))}
      </div>
    </div>
  );
}
