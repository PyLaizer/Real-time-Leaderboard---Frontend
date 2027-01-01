"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

interface ConfettiPiece {
  id: number;
  dx: number;
  dy: number;
  rotate: number;
  color: string;
  size: number;
  delay: number;
  isRibbon: boolean;
}

const CONFETTI_COLORS = ["#2563EB", "#F59E0B", "#10B981", "#84CC16", "#F43F5E", "#7C3AED"];

const PIECES: ConfettiPiece[] = Array.from({ length: 24 }, (_, idx) => {
  const angle = -Math.PI + (idx / 23) * Math.PI;
  const radius = 90 + ((idx * 37) % 130);
  const dx = Math.cos(angle) * radius * 1.45;
  const dy = Math.sin(angle) * radius * 0.75 + 70 + ((idx * 29) % 85);
  return {
    id: idx,
    dx,
    dy,
    rotate: (idx % 2 === 0 ? 1 : -1) * (140 + ((idx * 43) % 220)),
    color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
    size: idx % 3 === 0 ? 9 : 7,
    delay: (idx % 6) * 0.03,
    isRibbon: idx % 2 === 0,
  };
});

export function CelebrationConfetti({ active }: { active: boolean }) {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = React.useState(active);

  React.useEffect(() => {
    if (!active || prefersReduced) {
      return;
    }
    const timer = window.setTimeout(() => setVisible(false), 1800);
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
            initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
            animate={{
              x: piece.dx,
              y: piece.dy,
              scale: [0.4, 1.1, 0.9],
              opacity: [1, 1, 0],
              rotate: piece.rotate,
            }}
            transition={{
              duration: 1.35,
              delay: piece.delay,
              ease: [0.16, 1, 0.3, 1],
            }}
            style={{
              backgroundColor: piece.color,
              width: piece.isRibbon ? piece.size * 1.6 : piece.size,
              height: piece.isRibbon ? piece.size * 0.55 : piece.size,
            }}
            className="absolute block"
          />
        ))}
      </div>
    </div>
  );
}
