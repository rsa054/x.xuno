"use client";

import { motion } from "framer-motion";

const COLORS = ["#07b675", "#3b82f6", "#f5a524", "#e8b339", "#8b5cf6"];
const PARTICLES = Array.from({ length: 16 }, (_, i) => i);

/** A one-shot celebratory burst. Remount (via key) to replay. */
export function Confetti() {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {PARTICLES.map((i) => {
        const angle = (i / PARTICLES.length) * Math.PI * 2;
        const dist = 90 + (i % 4) * 26;
        const x = Math.cos(angle) * dist;
        const y = Math.sin(angle) * dist - 30;
        return (
          <motion.span
            key={i}
            className="absolute left-1/2 top-1/3 h-2.5 w-2.5 rounded-[2px]"
            style={{ background: COLORS[i % COLORS.length] }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
            animate={{
              x,
              y: y + 160,
              opacity: 0,
              scale: 0.6,
              rotate: (i % 2 ? 1 : -1) * 320,
            }}
            transition={{ duration: 1.1 + (i % 3) * 0.2, ease: "easeOut" }}
          />
        );
      })}
    </div>
  );
}
