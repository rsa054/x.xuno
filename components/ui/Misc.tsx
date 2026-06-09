import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn("shimmer rounded-2xl bg-surface-2", className)} />
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "brand" | "gold" | "info" | "warning" | "negative";
  className?: string;
}) {
  const tones = {
    neutral: "bg-surface-2 text-muted",
    brand: "bg-brand-soft text-forest",
    gold: "bg-gold/15 text-[#9a7012]",
    info: "bg-info/10 text-info",
    warning: "bg-warning/15 text-[#9a6b08]",
    negative: "bg-negative/10 text-negative",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function ProgressBar({
  value,
  className,
  barClassName,
}: {
  value: number; // 0..1
  className?: string;
  barClassName?: string;
}) {
  return (
    <div className={cn("h-2 w-full rounded-full bg-surface-2 overflow-hidden", className)}>
      <div
        className={cn("h-full rounded-full bg-brand transition-[width] duration-700 ease-out", barClassName)}
        style={{ width: `${Math.min(100, Math.max(0, value * 100))}%` }}
      />
    </div>
  );
}
