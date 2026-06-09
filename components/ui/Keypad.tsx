"use client";

import { motion } from "framer-motion";
import { Delete } from "lucide-react";
import { cn } from "@/lib/utils";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "del"];

export function Keypad({
  value,
  onChange,
  max = 50_000,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  max?: number;
  className?: string;
}) {
  const press = (k: string) => {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.(8);
    }
    if (k === "del") {
      onChange(value.slice(0, -1));
      return;
    }
    if (k === "." && value.includes(".")) return;
    if (k === "." && value === "") {
      onChange("0.");
      return;
    }
    // limit to 2 decimals
    const next = value + k;
    if (/\.\d{3,}$/.test(next)) return;
    if (Number(next) > max) return;
    onChange(next.replace(/^0(?=\d)/, ""));
  };

  return (
    <div className={cn("grid grid-cols-3 gap-1.5", className)}>
      {KEYS.map((k) => (
        <motion.button
          key={k}
          whileTap={{ scale: 0.92, backgroundColor: "rgba(7,182,117,0.10)" }}
          onClick={() => press(k)}
          className="grid h-14 place-items-center rounded-2xl text-2xl font-semibold text-ink"
        >
          {k === "del" ? <Delete className="h-6 w-6 text-muted" /> : k}
        </motion.button>
      ))}
    </div>
  );
}
