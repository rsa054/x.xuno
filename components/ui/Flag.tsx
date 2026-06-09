import { COUNTRIES } from "@/lib/fx";
import type { CountryCode } from "@/lib/types";
import { cn } from "@/lib/utils";

export function Flag({
  code,
  size = 28,
  className,
}: {
  code: CountryCode;
  size?: number;
  className?: string;
}) {
  const country = COUNTRIES[code];
  return (
    <span
      className={cn(
        "inline-grid place-items-center rounded-full bg-surface-2 ring-1 ring-line shrink-0 overflow-hidden",
        className,
      )}
      style={{ width: size, height: size, fontSize: size * 0.62 }}
      aria-label={country.name}
      title={country.name}
    >
      <span style={{ lineHeight: 1 }}>{country.flag}</span>
    </span>
  );
}
