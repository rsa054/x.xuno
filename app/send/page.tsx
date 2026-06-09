"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { ChevronLeft, X, Plus, Check } from "lucide-react";
import { useApp } from "@/lib/store";
import { COUNTRIES, CORRIDORS, quote } from "@/lib/fx";
import { fmtMoney, relativeTime } from "@/lib/format";
import { TOTAL_DURATION } from "@/lib/simulate";
import type { CountryCode, Recipient } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { Flag } from "@/components/ui/Flag";
import { Button } from "@/components/ui/Button";
import { Keypad } from "@/components/ui/Keypad";
import { Input } from "@/components/ui/Field";
import { RouteFeeMap } from "@/components/RouteFeeMap";
import { SlideToConfirm } from "@/components/SlideToConfirm";

type Step = "recipient" | "amount" | "review";

export default function SendPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-muted">Loading…</div>}>
      <SendFlow />
    </Suspense>
  );
}

function SendFlow() {
  const params = useSearchParams();
  const router = useRouter();
  const recipients = useApp((s) => s.recipients);
  const balance = useApp((s) => s.balanceUsd);
  const createTransfer = useApp((s) => s.createTransfer);

  const initial =
    recipients.find((r) => r.id === params.get("recipient")) ?? null;

  const [recipient, setRecipient] = useState<Recipient | null>(initial);
  const [step, setStep] = useState<Step>(initial ? "amount" : "recipient");
  const [amountStr, setAmountStr] = useState("");
  const [note, setNote] = useState("");

  const sendUsd = Number(amountStr) || 0;
  const q = recipient
    ? quote(sendUsd, recipient.country as Exclude<CountryCode, "US">)
    : null;
  const overBalance = q ? q.totalUsd > balance : false;
  const canContinue = sendUsd > 0 && !overBalance;

  const back = () => {
    if (step === "review") setStep("amount");
    else if (step === "amount" && !initial) setStep("recipient");
    else router.push("/");
  };

  const confirm = () => {
    if (!recipient || !canContinue) return;
    const t = createTransfer({ recipient, sendUsd, note: note.trim() || undefined });
    toast.success("Transfer started 🚀");
    router.replace(`/track/${t.id}?new=1`);
  };

  return (
    <div className="flex min-h-[100dvh] flex-col">
      {/* top bar */}
      <header className="flex items-center gap-3 px-6 pt-12 pb-3">
        <button
          onClick={back}
          className="grid h-10 w-10 -ml-1.5 place-items-center rounded-full bg-surface border border-line"
        >
          {step === "recipient" ? (
            <X className="h-5 w-5" />
          ) : (
            <ChevronLeft className="h-5 w-5" />
          )}
        </button>
        <div className="flex-1">
          <h1 className="text-lg font-bold text-forest">
            {step === "recipient"
              ? "Send to"
              : step === "amount"
                ? "Enter amount"
                : "Review & send"}
          </h1>
        </div>
        <StepDots step={step} />
      </header>

      <AnimatePresence mode="wait">
        {step === "recipient" && (
          <Stage key="recipient">
            <RecipientStep
              recipients={recipients}
              onPick={(r) => {
                setRecipient(r);
                setStep("amount");
              }}
            />
          </Stage>
        )}

        {step === "amount" && recipient && q && (
          <Stage key="amount">
            <AmountStep
              recipient={recipient}
              amountStr={amountStr}
              setAmountStr={setAmountStr}
              receive={q.receiveAmount}
              fee={q.fee}
              balance={balance}
              overBalance={overBalance}
              canContinue={canContinue}
              onContinue={() => setStep("review")}
            />
          </Stage>
        )}

        {step === "review" && recipient && q && (
          <Stage key="review">
            <div className="flex-1 px-6 pb-8">
              <RecipientChip recipient={recipient} />
              <div className="mt-4">
                <RouteFeeMap quote={q} country={recipient.country} />
              </div>

              <div className="mt-4 flex items-center justify-between rounded-2xl border border-line bg-surface px-4 py-3 text-sm">
                <span className="text-muted">Estimated arrival</span>
                <span className="font-semibold text-ink">
                  {relativeTime(Date.now() + TOTAL_DURATION)} ·{" "}
                  {CORRIDORS[recipient.country as Exclude<CountryCode, "US">].speed}
                </span>
              </div>

              <Input
                className="mt-3"
                placeholder="Add a note (optional)"
                value={note}
                maxLength={60}
                onChange={(e) => setNote(e.target.value)}
              />

              <div className="mt-6">
                <SlideToConfirm
                  label={`Slide to send ${fmtMoney(q.totalUsd)}`}
                  onConfirm={confirm}
                />
              </div>
              <p className="mt-3 text-center text-xs text-faint">
                {fmtMoney(q.sendUsd)} + {fmtMoney(q.fee)} fee debited from your wallet
              </p>
            </div>
          </Stage>
        )}
      </AnimatePresence>
    </div>
  );
}

function Stage({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-1 flex-col"
    >
      {children}
    </motion.div>
  );
}

function StepDots({ step }: { step: Step }) {
  const order: Step[] = ["recipient", "amount", "review"];
  const idx = order.indexOf(step);
  return (
    <div className="flex gap-1.5">
      {order.map((s, i) => (
        <span
          key={s}
          className={`h-1.5 rounded-full transition-all ${
            i <= idx ? "w-5 bg-brand" : "w-1.5 bg-line"
          }`}
        />
      ))}
    </div>
  );
}

function RecipientStep({
  recipients,
  onPick,
}: {
  recipients: Recipient[];
  onPick: (r: Recipient) => void;
}) {
  const router = useRouter();
  return (
    <div className="flex-1 px-6">
      <button
        onClick={() => router.push("/recipients?add=1")}
        className="mb-3 flex w-full items-center gap-3 rounded-2xl border border-dashed border-line bg-surface px-4 py-3.5 text-left active:scale-[0.99] transition-transform"
      >
        <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-soft text-forest">
          <Plus className="h-5 w-5" />
        </span>
        <span className="font-semibold text-ink">Add new recipient</span>
      </button>

      <div className="space-y-2">
        {recipients.map((r) => (
          <motion.button
            key={r.id}
            whileTap={{ scale: 0.98 }}
            onClick={() => onPick(r)}
            className="flex w-full items-center gap-3 rounded-2xl bg-surface border border-line/60 px-4 py-3 text-left"
          >
            <div className="relative">
              <Avatar name={r.name} color={r.color} size={46} />
              <span className="absolute -bottom-1 -right-1">
                <Flag code={r.country} size={18} />
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-ink">{r.name}</p>
              <p className="truncate text-[13px] text-muted">
                {r.relationship} · {r.bank} {r.accountMasked}
              </p>
            </div>
            <span className="text-xs font-medium text-faint">
              {COUNTRIES[r.country].name}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

function AmountStep({
  recipient,
  amountStr,
  setAmountStr,
  receive,
  fee,
  balance,
  overBalance,
  canContinue,
  onContinue,
}: {
  recipient: Recipient;
  amountStr: string;
  setAmountStr: (v: string) => void;
  receive: number;
  fee: number;
  balance: number;
  overBalance: boolean;
  canContinue: boolean;
  onContinue: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col px-6">
      <RecipientChip recipient={recipient} />

      <div className="flex flex-1 flex-col items-center justify-center py-6">
        <div className="tnum text-center text-6xl font-bold text-forest">
          <span className="text-4xl text-faint">$</span>
          {amountStr || "0"}
        </div>
        <motion.p
          key={receive}
          initial={{ opacity: 0.5, y: -2 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 rounded-full bg-brand-softer px-4 py-1.5 text-sm font-semibold text-forest"
        >
          {recipient.name.split(" ")[0]} gets{" "}
          {fmtMoney(receive, recipient.currency)}
        </motion.p>
        <p
          className={`mt-3 text-sm ${
            overBalance ? "font-semibold text-negative" : "text-muted"
          }`}
        >
          {overBalance
            ? `Not enough balance — you have ${fmtMoney(balance)}`
            : `Fee ${fmtMoney(fee)} · Balance ${fmtMoney(balance)}`}
        </p>
      </div>

      <div className="mb-3 flex justify-center gap-2">
        {[100, 200, 500].map((v) => (
          <button
            key={v}
            onClick={() => setAmountStr(String(v))}
            className="rounded-full bg-surface-2 px-4 py-1.5 text-sm font-semibold text-ink active:scale-95 transition-transform"
          >
            ${v}
          </button>
        ))}
      </div>

      <Keypad value={amountStr} onChange={setAmountStr} />

      <Button
        block
        size="lg"
        className="mt-3 mb-6"
        disabled={!canContinue}
        onClick={onContinue}
      >
        Continue
        <Check className="h-5 w-5" />
      </Button>
    </div>
  );
}

function RecipientChip({ recipient }: { recipient: Recipient }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-surface border border-line/60 px-4 py-3">
      <div className="relative">
        <Avatar name={recipient.name} color={recipient.color} size={44} />
        <span className="absolute -bottom-1 -right-1">
          <Flag code={recipient.country} size={18} />
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-ink">{recipient.name}</p>
        <p className="truncate text-[13px] text-muted">
          {recipient.bank} · {recipient.accountMasked}
        </p>
      </div>
    </div>
  );
}
