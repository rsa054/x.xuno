import { cn } from "@/lib/utils";

/** The square app mark — an "x" glyph, matching the PWA icon. */
export function BrandMark({
  size = 40,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "grid place-items-center rounded-[30%] bg-brand font-black text-night leading-none",
        className,
      )}
      style={{ width: size, height: size, fontSize: size * 0.5 }}
    >
      x
    </span>
  );
}

/** The "x.xuno" wordmark. The "x." is always brand-emerald; "xuno" inherits color. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-bold tracking-tight", className)}>
      <span className="text-brand">x.</span>xuno
    </span>
  );
}
