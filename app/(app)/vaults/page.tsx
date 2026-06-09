"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Plus, Sparkles, Lock, Unlock, TrendingUp } from "lucide-react";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/hooks";
import { VAULT_PLANS, planById } from "@/lib/fx";
import {
  accruedInterest,
  daysUntil,
  isMatured,
  projectedValue,
  vaultValue,
} from "@/lib/vault";
import { fmtMoney, fmtPct, fmtDate } from "@/lib/format";
import type { Vault, VaultTermId } from "@/lib/types";
import { PageHeader, SectionHeader, EmptyState } from "@/components/common";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { Input } from "@/components/ui/Field";
import { ProgressBar, Badge } from "@/components/ui/Misc";

export default function VaultsPage() {
  const vaults = useApp((s) => s.vaults);
  const balance = useApp((s) => s.balanceUsd);
  const closeVault = useApp((s) => s.closeVault);
  const now = useNow(250);
  const [open, setOpen] = useState(false);

  const principal = vaults.reduce((s, v) => s + v.principal, 0);
  const value = vaults.reduce((s, v) => s + vaultValue(v, now), 0);
  const earned = vaults.reduce((s, v) => s + accruedInterest(v, now), 0);
  const bestApy = Math.max(...VAULT_PLANS.map((p) => p.apy));

  const withdraw = (v: Vault) => {
    const payout = closeVault(v.id);
    toast.success(`Withdrew ${fmtMoney(payout)} to your wallet`);
  };

  return (
    <div>
      <PageHeader title="Vaults" subtitle="Grow your held balance" back={false} />

      {/* Summary */}
      <section className="px-6">
        <div className="grain-forest relative overflow-hidden rounded-[2rem] p-6 text-white shadow-pop">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gold/20 blur-2xl" />
          <div className="flex items-center gap-2 text-sm text-white/60">
            <Sparkles className="h-4 w-4 text-gold" />
            Total in vaults
          </div>
          <LiveAmount value={value} className="mt-1" />
          <div className="mt-4 flex gap-3">
            <Mini label="Principal" value={fmtMoney(principal)} />
            <Mini
              label="Interest earned"
              value={`+${fmtMoney(earned, "USD")}`}
              accent
            />
          </div>
        </div>
      </section>

      {/* New vault CTA */}
      <section className="px-6 mt-4">
        <Button block size="lg" onClick={() => setOpen(true)}>
          <Plus className="h-5 w-5" />
          Open a vault
        </Button>
      </section>

      {/* Your vaults */}
      <section className="px-6 mt-6">
        <SectionHeader title="Your vaults" />
        {vaults.length === 0 ? (
          <EmptyState
            icon={<TrendingUp className="h-7 w-7" />}
            title="No vaults yet"
            body="Open a vault to start earning interest on your held balance."
          />
        ) : (
          <div className="space-y-3">
            {vaults.map((v) => (
              <VaultCard key={v.id} vault={v} now={now} onWithdraw={() => withdraw(v)} />
            ))}
          </div>
        )}
      </section>

      {/* Plans */}
      <section className="px-6 mt-6">
        <SectionHeader title="Rates" />
        <div className="grid grid-cols-2 gap-3">
          {VAULT_PLANS.map((p) => (
            <div
              key={p.id}
              className="rounded-3xl bg-surface border border-line/60 shadow-card p-4"
            >
              <p className="text-sm font-semibold text-ink">{p.label}</p>
              <p className="tnum text-2xl font-bold text-brand-strong">
                {fmtPct(p.apy, 1)}
              </p>
              <p className="mt-1 text-xs text-muted">{p.blurb}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-faint">
          Up to {fmtPct(bestApy, 1)} APY · interest simulated, accrues every second
        </p>
      </section>

      <NewVaultSheet open={open} onClose={() => setOpen(false)} balance={balance} />
    </div>
  );
}

function VaultCard({
  vault,
  now,
  onWithdraw,
}: {
  vault: Vault;
  now: number;
  onWithdraw: () => void;
}) {
  const matured = isMatured(vault, now);
  const plan = planById(vault.planId);
  const value = vaultValue(vault, now);
  const earned = accruedInterest(vault, now);

  const progress =
    vault.maturityAt == null
      ? 1
      : Math.min(
          1,
          (now - vault.createdAt) / (vault.maturityAt - vault.createdAt),
        );
  const left = vault.maturityAt ? daysUntil(vault.maturityAt, now) : 0;

  return (
    <motion.div
      layout
      className="rounded-3xl bg-surface border border-line/60 shadow-card p-4"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="font-bold text-ink">{vault.name}</p>
          <p className="text-[13px] text-muted">{plan.label}</p>
        </div>
        <Badge tone={matured ? "brand" : "gold"}>
          {matured ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
          {fmtPct(vault.apy, 1)} APY
        </Badge>
      </div>

      <div className="mt-3 flex items-end justify-between">
        <div>
          <p className="text-xs text-muted">Current value</p>
          <p className="tnum text-2xl font-bold text-forest">
            {fmtMoney(value)}
            <span className="ml-1 align-middle text-xs font-semibold text-brand-strong">
              +{earned.toFixed(4)}
            </span>
          </p>
        </div>
        <div className="text-right text-xs text-muted">
          <p>Principal {fmtMoney(vault.principal)}</p>
        </div>
      </div>

      {vault.maturityAt && (
        <div className="mt-3">
          <ProgressBar value={progress} barClassName={matured ? "bg-brand" : "bg-gold"} />
          <div className="mt-1.5 flex justify-between text-xs text-muted">
            <span>Opened {fmtDate(vault.createdAt)}</span>
            <span>
              {matured ? "Matured" : `${left}d to maturity`}
            </span>
          </div>
        </div>
      )}

      <Button
        block
        size="sm"
        variant={matured ? "primary" : "surface"}
        className="mt-3"
        onClick={onWithdraw}
      >
        {matured ? "Withdraw to wallet" : "Withdraw early"}
      </Button>
    </motion.div>
  );
}

function NewVaultSheet({
  open,
  onClose,
  balance,
}: {
  open: boolean;
  onClose: () => void;
  balance: number;
}) {
  const openVault = useApp((s) => s.openVault);
  const [planId, setPlanId] = useState<VaultTermId>("m6");
  const [amount, setAmount] = useState("");
  const [name, setName] = useState("");

  const plan = planById(planId);
  const principal = Number(amount) || 0;
  const over = principal > balance;
  const valid = principal > 0 && !over;
  const projected = projectedValue(principal, plan.apy, plan.termMonths);

  const submit = () => {
    if (!valid) return;
    openVault(planId, principal, name.trim() || "My vault");
    toast.success(`Opened ${plan.label} vault with ${fmtMoney(principal)}`);
    onClose();
    setAmount("");
    setName("");
  };

  return (
    <Sheet open={open} onClose={onClose} title="Open a vault">
      <p className="mb-4 text-sm text-muted">
        Choose a plan. Longer locks earn more.
      </p>

      <div className="grid grid-cols-2 gap-2">
        {VAULT_PLANS.map((p) => {
          const active = p.id === planId;
          return (
            <button
              key={p.id}
              onClick={() => setPlanId(p.id)}
              className={`rounded-2xl border p-3 text-left transition-colors ${
                active
                  ? "border-brand bg-brand-softer"
                  : "border-line bg-surface"
              }`}
            >
              <p className="text-sm font-semibold text-ink">{p.label}</p>
              <p className="tnum text-lg font-bold text-brand-strong">
                {fmtPct(p.apy, 1)}
              </p>
            </button>
          );
        })}
      </div>

      <div className="mt-4 space-y-3">
        <Input
          placeholder="Vault name (e.g. Emergency fund)"
          value={name}
          maxLength={28}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          inputMode="decimal"
          placeholder="Amount in USD"
          value={amount}
          onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))}
        />
        <p className={`text-sm ${over ? "text-negative font-semibold" : "text-muted"}`}>
          {over
            ? `Not enough — you have ${fmtMoney(balance)}`
            : `Available ${fmtMoney(balance)}`}
        </p>
      </div>

      {principal > 0 && !over && (
        <div className="mt-4 flex items-center justify-between rounded-2xl bg-brand-softer p-4">
          <div>
            <p className="text-xs text-brand-strong/80">
              Projected value{plan.termMonths ? ` in ${plan.termMonths} mo` : " in 12 mo"}
            </p>
            <p className="tnum text-lg font-bold text-forest">
              {fmtMoney(projected)}
            </p>
          </div>
          <Badge tone="brand">
            +{fmtMoney(projected - principal)}
          </Badge>
        </div>
      )}

      <Button block size="lg" className="mt-5" disabled={!valid} onClick={submit}>
        Open vault
      </Button>
    </Sheet>
  );
}

function LiveAmount({ value, className }: { value: number; className?: string }) {
  const whole = Math.floor(value);
  const decimals = value.toFixed(6).split(".")[1];
  return (
    <div className={className}>
      <span className="tnum text-4xl font-bold text-white">
        ${whole.toLocaleString()}
        <span className="text-xl text-white/50">.{decimals.slice(0, 2)}</span>
        <span className="text-sm text-brand">{decimals.slice(2)}</span>
      </span>
    </div>
  );
}

function Mini({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="flex-1 rounded-2xl bg-white/10 px-3 py-2 backdrop-blur">
      <p className="text-[11px] text-white/60">{label}</p>
      <p className={`tnum font-bold ${accent ? "text-brand" : "text-white"}`}>
        {value}
      </p>
    </div>
  );
}
