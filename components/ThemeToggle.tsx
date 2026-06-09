"use client";

import { Sun, Moon, Monitor } from "lucide-react";
import { motion } from "framer-motion";
import { useTheme, type ThemeMode } from "@/lib/theme";
import { cn } from "@/lib/utils";

const OPTIONS: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "Auto", icon: Monitor },
];

export function ThemeToggle() {
  const mode = useTheme((s) => s.mode);
  const setMode = useTheme((s) => s.setMode);

  return (
    <div className="flex rounded-2xl bg-surface-2 p-1">
      {OPTIONS.map((opt) => {
        const active = opt.value === mode;
        const Icon = opt.icon;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => setMode(opt.value)}
            className={cn(
              "relative flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold transition-colors z-10",
              active ? "text-forest" : "text-muted hover:text-ink",
            )}
          >
            {active && (
              <motion.span
                layoutId="theme-seg"
                className="absolute inset-0 rounded-xl bg-surface shadow-card"
                transition={{ type: "spring", stiffness: 500, damping: 40 }}
              />
            )}
            <Icon className="relative h-4 w-4" />
            <span className="relative">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
