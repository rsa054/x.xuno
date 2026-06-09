"use client";

import { motion } from "framer-motion";
import { ArrowDown, Banknote, Coins, Sparkles, ShieldCheck } from "lucide-react";
import { bankCost, COUNTRIES, type Quote } from "@/lib/fx";
import { fmtMoney } from "@/lib/format";
import { Flag } from "@/components/ui/Flag";
import type { CountryCode } from "@/lib/types";

/**
 * The "radical transparency" view — shows exactly where every dollar goes,
 * the mid-market rate (0% markup), and how much a bank would overcharge.
 */
export function RouteFeeMap({
  quote,
  country,
}: {
  quote: Quote;
  country: CountryCode;
}) {
  const dest = COUNTRIES[country];
  const bank = bankCost(quote.sendUsd);
  const bankExtra =
    bank.fee + quote.sendUsd * bank.markupPct - quote.fee;

  const rows = [
    {
      icon: <Coins className="h-4 w-4" />,
      label: "You send",
      value: fmtMoney(quote.sendUsd, "USD"),
      sub: "Transfer amount",
    },
    {
      icon: <Banknote className="h-4 w-4" />,
      label: "x.xuno fee",
      value: `− ${fmtMoney(quote.fee, "USD")}`,
      sub: "$1.20 + 0.45% · no FX markup",
      muted: true,
    },
  ];

  return (
    <div>
      <div className="relative rounded-3xl border border-line bg-surface p-4">
        {rows.map((r, i) => (
          <motion.div
            key={r.label}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            className="flex items-center gap-3 py-2"
          >
            <span
              className={`grid h-9 w-9 place-items-center rounded-full ${
                r.muted ? "bg-surface-2 text-muted" : "bg-brand-soft text-forest"
              }`}
            >
              {r.icon}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink">{r.label}</p>
              <p className="text-xs text-faint">{r.sub}</p>
            </div>
            <p className="tnum font-bold text-ink">{r.value}</p>
          </motion.div>
        ))}

        <div className="my-1 flex justify-center">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-surface-2 text-muted">
            <ArrowDown className="h-4 w-4" />
          </span>
        </div>

        {/* conversion highlight */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.18 }}
          className="rounded-2xl bg-brand-softer border border-brand/20 p-3"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand-strong" />
              <span className="text-sm font-semibold text-forest">
                Mid-market rate
              </span>
            </div>
            <span className="tnum text-sm font-bold text-forest">
              1 USD = {quote.rate.toLocaleString()} {quote.currency}
            </span>
          </div>
          <p className="mt-1 text-xs text-brand-strong/80">
            The same rate you see on Google. We add 0% markup.
          </p>
        </motion.div>

        <div className="my-1 flex justify-center">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-surface-2 text-muted">
            <ArrowDown className="h-4 w-4" />
          </span>
        </div>

        {/* recipient gets */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24 }}
          className="flex items-center gap-3 rounded-2xl bg-night p-4 text-white"
        >
          <Flag code={country} size={40} />
          <div className="flex-1">
            <p className="text-xs text-white/60">They receive in {dest.name}</p>
            <p className="tnum text-2xl font-bold">
              {fmtMoney(quote.receiveAmount, quote.currency)}
            </p>
          </div>
        </motion.div>
      </div>

      {/* bank comparison */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.32 }}
        className="mt-3 flex items-center gap-2 rounded-2xl bg-positive/8 px-4 py-3"
      >
        <ShieldCheck className="h-5 w-5 shrink-0 text-positive" />
        <p className="text-sm text-ink">
          You save about{" "}
          <span className="font-bold text-positive">
            {fmtMoney(Math.max(0, bankExtra))}
          </span>{" "}
          vs a typical bank transfer.
        </p>
      </motion.div>
    </div>
  );
}
