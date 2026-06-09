"use client";

import { useRef, useState } from "react";
import { motion, useMotionValue, animate } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";

export function SlideToConfirm({
  label = "Slide to send",
  onConfirm,
}: {
  label?: string;
  onConfirm: () => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [done, setDone] = useState(false);
  const KNOB = 56;

  const handleEnd = () => {
    const track = trackRef.current;
    if (!track || done) return;
    const max = track.offsetWidth - KNOB - 8;
    if (x.get() > max * 0.75) {
      animate(x, max, { type: "spring", stiffness: 400, damping: 40 });
      setDone(true);
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate?.([10, 30, 10]);
      }
      setTimeout(onConfirm, 350);
    } else {
      animate(x, 0, { type: "spring", stiffness: 500, damping: 40 });
    }
  };

  return (
    <div
      ref={trackRef}
      className="relative h-16 w-full select-none overflow-hidden rounded-2xl bg-night"
    >
      <div className="absolute inset-0 grid place-items-center text-sm font-semibold text-white/70">
        {done ? "Sending…" : label}
      </div>
      <motion.div
        drag="x"
        dragConstraints={trackRef}
        dragElastic={0}
        dragMomentum={false}
        style={{ x }}
        onDragEnd={handleEnd}
        className="absolute left-1 top-1 grid h-14 w-14 cursor-grab place-items-center rounded-xl bg-brand text-forest active:cursor-grabbing"
      >
        {done ? (
          <Check className="h-6 w-6" strokeWidth={3} />
        ) : (
          <ArrowRight className="h-6 w-6" strokeWidth={2.6} />
        )}
      </motion.div>
    </div>
  );
}
