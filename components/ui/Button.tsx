"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

const button = cva(
  "inline-flex items-center justify-center gap-2 font-semibold select-none transition-colors disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none",
  {
    variants: {
      variant: {
        primary: "bg-brand text-forest hover:bg-brand-strong hover:text-white",
        forest: "bg-night text-white hover:bg-night-2",
        soft: "bg-brand-soft text-forest hover:bg-brand-soft/70",
        surface: "bg-surface text-ink border border-line hover:bg-surface-2",
        ghost: "bg-transparent text-ink hover:bg-surface-2",
        danger: "bg-negative/10 text-negative hover:bg-negative/20",
      },
      size: {
        sm: "h-9 px-3.5 text-sm rounded-xl",
        md: "h-11 px-5 text-[15px] rounded-2xl",
        lg: "h-14 px-6 text-base rounded-2xl",
        icon: "h-11 w-11 rounded-2xl",
        pill: "h-9 px-4 text-sm rounded-full",
      },
      block: { true: "w-full", false: "" },
    },
    defaultVariants: { variant: "primary", size: "md", block: false },
  },
);

export interface ButtonProps
  extends Omit<HTMLMotionProps<"button">, "ref">,
    VariantProps<typeof button> {}

export function Button({
  className,
  variant,
  size,
  block,
  children,
  ...props
}: ButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className={cn(button({ variant, size, block }), className)}
      {...props}
    >
      {children}
    </motion.button>
  );
}
