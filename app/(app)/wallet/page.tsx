"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Wallet as WalletIcon, PiggyBank, ArrowUpRight, TrendingUp } from "lucide-react";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/hooks";
import { vaultValue } from "@/lib/vault";
import { fmtMoney } from "@/lib/format";
import { PageHeader, SectionHeader } from "@/components/common";
import { BalanceCard } from "@/components/home";
import { TransferRow } from "@/components/TransferRow";

export default function WalletPage() {
  const vaults = useApp((s) => s.vaults);
  const balance = useApp((s) => s.balanceUsd);
  const transfers = useApp((s) => s.transfers);
  const now = useNow(30_000);
  const router = useRouter();

  const vaultTotal = vaults.reduce((s, v) => s + vaultValue(v, now), 0);
  const total = balance + vaultTotal;

  return (
    <div>
      <PageHeader title="Wallet" subtitle={`${fmtMoney(total)} total`} back={false} />

      <section className="px-6">
        <BalanceCard />
      </section>

      <section className="px-6 mt-5">
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            icon={<WalletIcon className="h-5 w-5" />}
            label="Available"
            value={fmtMoney(balance)}
            tone="brand"
            onClick={() => {}}
          />
          <Link href="/vaults">
            <StatCard
              icon={<PiggyBank className="h-5 w-5" />}
              label="In vaults"
              value={fmtMoney(vaultTotal)}
              tone="gold"
            />
          </Link>
        </div>
      </section>

      <section className="px-6 mt-5">
        <div
          onClick={() => router.push("/vaults")}
          className="flex cursor-pointer items-center gap-3 rounded-3xl bg-gradient-to-r from-brand-softer to-surface border border-brand/15 p-4"
        >
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-brand text-forest">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-forest">Put idle cash to work</p>
            <p className="text-[13px] text-muted">
              Move balance into a vault and earn up to 6% APY
            </p>
          </div>
          <ArrowUpRight className="h-5 w-5 text-brand-strong" />
        </div>
      </section>

      <section className="px-6 mt-6">
        <SectionHeader
          title="Statement"
          action={
            <Link href="/activity" className="text-sm font-semibold text-brand-strong">
              See all
            </Link>
          }
        />
        <div className="rounded-3xl bg-surface border border-line/60 shadow-card divide-y divide-line">
          {transfers.slice(0, 6).map((t) => (
            <TransferRow key={t.id} transfer={t} />
          ))}
        </div>
      </section>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  tone,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: "brand" | "gold";
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className="rounded-3xl bg-surface border border-line/60 shadow-card p-4"
    >
      <div
        className={`mb-3 grid h-10 w-10 place-items-center rounded-2xl ${
          tone === "brand" ? "bg-brand-soft text-forest" : "bg-gold/15 text-gold"
        }`}
      >
        {icon}
      </div>
      <p className="text-[13px] text-muted">{label}</p>
      <p className="tnum text-xl font-bold text-ink">{value}</p>
    </div>
  );
}
