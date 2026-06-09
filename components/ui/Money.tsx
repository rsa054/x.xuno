"use client";

import { useCountUp } from "@/lib/hooks";
import { splitMoney } from "@/lib/format";
import type { Currency } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Big hero balance with animated count-up and de-emphasised decimals. */
export function MoneyDisplay({
  amount,
  currency = "USD",
  className,
  animate = true,
  size = "lg",
}: {
  amount: number;
  currency?: Currency;
  className?: string;
  animate?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const animated = useCountUp(animate ? amount : amount);
  const value = animate ? animated : amount;
  const { symbol, whole, frac, negative } = splitMoney(value, currency);

  const sizes = {
    sm: "text-xl",
    md: "text-3xl",
    lg: "text-[2.75rem] leading-none",
    xl: "text-6xl leading-none",
  } as const;

  return (
    <span className={cn("tnum font-bold inline-flex items-baseline", sizes[size], className)}>
      {negative && "-"}
      <span className="opacity-60 mr-0.5 font-semibold" style={{ fontSize: "0.62em" }}>
        {symbol}
      </span>
      {whole}
      <span className="opacity-50" style={{ fontSize: "0.62em" }}>
        {frac}
      </span>
    </span>
  );
}
