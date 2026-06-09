"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Plus,
  ArrowUpRight,
  TrendingUp,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/hooks";
import { isSettled, progressOf } from "@/lib/simulate";
import { fmtMoney, fmtPct, relativeTime } from "@/lib/format";
import { CORRIDORS, DEST_CODES, VAULT_PLANS } from "@/lib/fx";
import { vaultValue } from "@/lib/vault";
import { MoneyDisplay } from "@/components/ui/Money";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { Input } from "@/components/ui/Field";
import { Avatar } from "@/components/ui/Avatar";
import { Flag } from "@/components/ui/Flag";
import { ProgressBar } from "@/components/ui/Misc";

export function BalanceCard() {
  const balance = useApp((s) => s.balanceUsd);
  const vaults = useApp((s) => s.vaults);
  const now = useNow(30_000);
  const topUp = useApp((s) => s.topUp);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");

  const vaultTotal = vaults.reduce((sum, v) => sum + vaultValue(v, now), 0);

  const addMoney = (value: number) => {
    if (value <= 0) return;
    topUp(value);
    toast.success(`Added ${fmtMoney(value)} to your wallet`);
    setOpen(false);
    setAmount("");
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="grain-forest relative overflow-hidden rounded-[2rem] px-7 py-7 text-white shadow-pop"
      >
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand/20 blur-2xl" />
        <p className="text-sm font-medium text-white/60">Total balance</p>
        <div className="mt-1.5 text-white">
          <MoneyDisplay amount={balance} size="xl" />
        </div>

        {vaultTotal > 0 && (
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-brand backdrop-blur">
            <TrendingUp className="h-3.5 w-3.5" />
            {fmtMoney(vaultTotal)} growing in vaults
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <Button
            variant="primary"
            block
            onClick={() => router.push("/send")}
            className="bg-brand"
          >
            <ArrowUpRight className="h-5 w-5" />
            Send
          </Button>
          <Button
            variant="soft"
            block
            onClick={() => setOpen(true)}
            className="bg-white/15 text-white hover:bg-white/25"
          >
            <Plus className="h-5 w-5" />
            Add money
          </Button>
        </div>
      </motion.div>

      <Sheet open={open} onClose={() => setOpen(false)} title="Add money">
        <p className="mb-4 text-center text-sm text-muted">
          Top up your x.xuno wallet (simulated).
        </p>
        <div className="mb-4 grid grid-cols-3 gap-2">
          {[100, 250, 500, 1000, 2000, 5000].map((v) => (
            <button
              key={v}
              onClick={() => setAmount(String(v))}
              className="rounded-2xl border border-line bg-surface py-3 font-semibold text-ink active:scale-95 transition-transform"
            >
              ${v.toLocaleString()}
            </button>
          ))}
        </div>
        <Input
          inputMode="decimal"
          placeholder="Custom amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))}
        />
        <Button
          block
          size="lg"
          className="mt-4"
          disabled={!Number(amount)}
          onClick={() => addMoney(Number(amount))}
        >
          Add {amount ? fmtMoney(Number(amount)) : "money"}
        </Button>
      </Sheet>
    </>
  );
}

export function QuickSendStrip() {
  const recipients = useApp((s) => s.recipients);
  const router = useRouter();

  return (
    <div className="-mx-6 overflow-x-auto no-scrollbar px-6">
      <div className="flex gap-4">
        <button
          onClick={() => router.push("/recipients?add=1")}
          className="flex w-16 shrink-0 flex-col items-center gap-1.5"
        >
          <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-dashed border-line text-faint">
            <Plus className="h-6 w-6" />
          </span>
          <span className="text-xs font-medium text-muted">Add</span>
        </button>

        {recipients.map((r) => (
          <button
            key={r.id}
            onClick={() => router.push(`/send?recipient=${r.id}`)}
            className="flex w-16 shrink-0 flex-col items-center gap-1.5"
          >
            <span className="relative">
              <Avatar name={r.name} color={r.color} size={56} />
              <span className="absolute -bottom-0.5 -right-0.5">
                <Flag code={r.country} size={20} />
              </span>
            </span>
            <span className="w-16 truncate text-center text-xs font-medium text-ink">
              {r.name.split(" ")[0]}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ActiveTransfers() {
  const transfers = useApp((s) => s.transfers);
  const now = useNow(1000);
  const active = transfers.filter((t) => !isSettled(t, now));

  if (active.length === 0) return null;

  return (
    <div className="space-y-3">
      {active.map((t) => {
        const prog = progressOf(t, now);
        return (
          <Link key={t.id} href={`/track/${t.id}`} className="block">
            <motion.div
              whileTap={{ scale: 0.98 }}
              className="rounded-3xl border border-info/20 bg-info/5 p-5"
            >
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-info opacity-60" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-info" />
                  </span>
                  <span className="text-sm font-bold text-info">
                    {prog.stage.title}
                  </span>
                </div>
                <span className="text-xs font-medium text-muted">
                  {fmtMoney(t.totalUsd)} → {t.recipientName.split(" ")[0]}
                </span>
              </div>
              <ProgressBar
                value={prog.overall}
                barClassName="bg-info"
                className="bg-info/15"
              />
              <p className="mt-2 text-xs text-muted">
                Arrives {relativeTime(prog.etaAt, now)} · tap to track live
              </p>
            </motion.div>
          </Link>
        );
      })}
    </div>
  );
}

export function VaultTeaser() {
  const vaults = useApp((s) => s.vaults);
  const now = useNow(30_000);
  const total = vaults.reduce((s, v) => s + vaultValue(v, now), 0);
  const bestApy = Math.max(...VAULT_PLANS.map((p) => p.apy));

  return (
    <Link href="/vaults" className="block">
      <motion.div
        whileTap={{ scale: 0.98 }}
        className="flex items-center gap-4 rounded-3xl bg-surface border border-line/60 shadow-card p-5"
      >
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gold/15 text-gold">
          <Sparkles className="h-6 w-6" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-ink">
            {total > 0 ? `${fmtMoney(total)} in vaults` : "Grow your money"}
          </p>
          <p className="text-[13px] text-muted">
            Earn up to {fmtPct(bestApy, 1)} APY · fixed deposits
          </p>
        </div>
        <ChevronRight className="h-5 w-5 text-faint" />
      </motion.div>
    </Link>
  );
}

export function RateTicker() {
  return (
    <div className="-mx-6 overflow-x-auto no-scrollbar px-6">
      <div className="flex gap-2">
        {DEST_CODES.map((code) => {
          const c = CORRIDORS[code];
          return (
            <div
              key={code}
              className="flex shrink-0 items-center gap-2 rounded-2xl border border-line bg-surface px-3 py-2"
            >
              <Flag code={code} size={22} />
              <div className="leading-tight">
                <p className="tnum text-sm font-bold text-ink">
                  {c.rate.toLocaleString()}
                </p>
                <p className="text-[11px] text-faint">1 USD · {c.currency}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
