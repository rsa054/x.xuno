import { CURRENCY_DECIMALS, CURRENCY_SYMBOL } from "./fx";
import type { Currency } from "./types";

export function fmtMoney(
  amount: number,
  currency: Currency = "USD",
  opts: { symbol?: boolean; sign?: boolean } = {},
): string {
  const { symbol = true, sign = false } = opts;
  const decimals = CURRENCY_DECIMALS[currency];
  const abs = Math.abs(amount);
  const num = abs.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const prefix = amount < 0 ? "-" : sign ? "+" : "";
  const sym = symbol ? CURRENCY_SYMBOL[currency] : "";
  const space = currency === "USD" || currency === "INR" ? "" : " ";
  return `${prefix}${sym}${space}${num}`;
}

/** Split a USD amount into the big integer part and the ".cc" decimals for display. */
export function splitMoney(amount: number, currency: Currency = "USD") {
  const decimals = CURRENCY_DECIMALS[currency];
  const fixed = Math.abs(amount).toFixed(decimals);
  const [whole, frac] = fixed.split(".");
  const grouped = Number(whole).toLocaleString("en-US");
  return {
    symbol: CURRENCY_SYMBOL[currency],
    whole: grouped,
    frac: frac ? `.${frac}` : "",
    negative: amount < 0,
  };
}

export function fmtPct(p: number, decimals = 2) {
  return `${(p * 100).toFixed(decimals)}%`;
}

export function fmtDate(ts: number) {
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function fmtDateShort(ts: number) {
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function fmtTime(ts: number) {
  return new Date(ts).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function relativeTime(ts: number, now: number = Date.now()): string {
  const diff = ts - now;
  const abs = Math.abs(diff);
  const sec = Math.round(abs / 1000);
  const min = Math.round(sec / 60);
  const hr = Math.round(min / 60);
  const day = Math.round(hr / 24);
  const fut = diff > 0;
  if (sec < 45) return fut ? "in a few seconds" : "just now";
  if (min < 60) return fut ? `in ${min} min` : `${min} min ago`;
  if (hr < 24) return fut ? `in ${hr} hr` : `${hr} hr ago`;
  if (day < 30) return fut ? `in ${day}d` : `${day}d ago`;
  return fmtDateShort(ts);
}

export function initialsOf(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("");
}
