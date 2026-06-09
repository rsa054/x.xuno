"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Wallet,
  RefreshCw,
  Send,
  Landmark,
  CheckCircle2,
  X,
  Home,
  Repeat,
  Share2,
} from "lucide-react";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/hooks";
import { isSettled, progressOf, STAGES, TOTAL_DURATION } from "@/lib/simulate";
import { COUNTRIES } from "@/lib/fx";
import { fmtMoney, fmtTime, relativeTime } from "@/lib/format";
import { Avatar } from "@/components/ui/Avatar";
import { Flag } from "@/components/ui/Flag";
import { Button } from "@/components/ui/Button";
import { Divider } from "@/components/ui/Card";
import { Confetti } from "@/components/Confetti";

const ICONS: Record<string, typeof Wallet> = {
  Wallet,
  RefreshCw,
  Send,
  Landmark,
  CheckCircle2,
};

export default function TrackPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const transfer = useApp((s) => s.transfers.find((t) => t.id === params.id));

  const settled = transfer ? isSettled(transfer) : true;
  const now = useNow(400, !settled);

  const [celebrated, setCelebrated] = useState(false);
  const wasDone = useRef(false);

  const prog = transfer ? progressOf(transfer, now) : null;

  useEffect(() => {
    if (prog?.done && !wasDone.current) {
      wasDone.current = true;
      setCelebrated(true);
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate?.([12, 40, 12, 40, 20]);
      }
    }
  }, [prog?.done]);

  if (!transfer || !prog) {
    return (
      <div className="grid min-h-[80dvh] place-items-center px-6 text-center">
        <div>
          <p className="text-lg font-bold text-ink">Transfer not found</p>
          <Button className="mt-4" onClick={() => router.push("/")}>
            Go home
          </Button>
        </div>
      </div>
    );
  }

  const dest = COUNTRIES[transfer.country];

  return (
    <div>
      {/* Hero */}
      <div className="grain-forest relative overflow-hidden px-6 pt-12 pb-8 text-white">
        {celebrated && <Confetti key="confetti" />}

        <div className="flex items-center justify-between">
          <button
            onClick={() => router.push("/")}
            className="grid h-10 w-10 place-items-center rounded-full bg-white/10 backdrop-blur"
          >
            <X className="h-5 w-5" />
          </button>
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">
            Ref {transfer.ref}
          </span>
        </div>

        <div className="mt-6 text-center">
          <p className="text-sm text-white/60">
            {prog.done ? "Delivered to" : "Sending to"}
          </p>
          <p className="text-xl font-bold">{transfer.recipientName}</p>
          <motion.div
            key={prog.done ? "done" : "live"}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mt-2"
          >
            <span className="tnum text-4xl font-bold">
              {fmtMoney(transfer.receiveAmount, transfer.currency)}
            </span>
          </motion.div>
          <p className="mt-2 text-sm text-white/70">
            {prog.done
              ? `Completed ${fmtTime(transfer.startedAt + TOTAL_DURATION)}`
              : `Arrives ${relativeTime(prog.etaAt, now)}`}
          </p>
        </div>

        {/* journey track */}
        <JourneyTrack country={transfer.country} overall={prog.overall} done={prog.done} />
      </div>

      {/* Stage stepper */}
      <div className="px-6 -mt-4">
        <div className="rounded-3xl bg-surface border border-line/60 shadow-card p-2">
          {STAGES.map((stage, i) => {
            const status =
              prog.done || prog.index > i
                ? "done"
                : prog.index === i
                  ? "active"
                  : "pending";
            const Icon = ICONS[stage.icon] ?? Wallet;
            const stamp = transfer.startedAt + stage.at;
            return (
              <div key={stage.id} className="flex gap-3 px-3 py-2.5">
                <div className="flex flex-col items-center">
                  <motion.span
                    animate={
                      status === "active"
                        ? { scale: [1, 1.12, 1] }
                        : { scale: 1 }
                    }
                    transition={{
                      repeat: status === "active" ? Infinity : 0,
                      duration: 1.4,
                    }}
                    className={`grid h-9 w-9 place-items-center rounded-full ${
                      status === "done"
                        ? "bg-brand text-forest"
                        : status === "active"
                          ? "bg-info text-white"
                          : "bg-surface-2 text-faint"
                    }`}
                  >
                    {status === "done" ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <Icon className="h-5 w-5" />
                    )}
                  </motion.span>
                  {i < STAGES.length - 1 && (
                    <span
                      className={`my-1 w-0.5 flex-1 rounded-full ${
                        status === "done" ? "bg-brand" : "bg-line"
                      }`}
                      style={{ minHeight: 14 }}
                    />
                  )}
                </div>
                <div className="flex-1 pb-1">
                  <p
                    className={`font-semibold ${
                      status === "pending" ? "text-faint" : "text-ink"
                    }`}
                  >
                    {stage.title}
                  </p>
                  <p className="text-[13px] text-muted">
                    {status === "active"
                      ? stage.active
                      : status === "done"
                        ? `${stage.done} · ${fmtTime(stamp)}`
                        : "Pending"}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Details */}
      <div className="px-6 mt-4">
        <div className="rounded-3xl bg-surface border border-line/60 shadow-card p-4">
          <DetailRow label="You sent" value={fmtMoney(transfer.sendUsd)} />
          <DetailRow label="Fee" value={fmtMoney(transfer.fee)} />
          <DetailRow
            label="Total paid"
            value={fmtMoney(transfer.totalUsd)}
            bold
          />
          <Divider className="my-2" />
          <DetailRow
            label="Rate"
            value={`1 USD = ${transfer.rate.toLocaleString()} ${transfer.currency}`}
          />
          <DetailRow
            label="To"
            value={
              <span className="flex items-center gap-1.5">
                <Flag code={transfer.country} size={18} />
                {dest.name}
              </span>
            }
          />
          {transfer.note && <DetailRow label="Note" value={transfer.note} />}
        </div>
      </div>

      {/* Actions */}
      <div className="px-6 mt-4 space-y-2">
        <Button
          block
          size="lg"
          variant={prog.done ? "primary" : "surface"}
          onClick={() => router.push("/")}
        >
          <Home className="h-5 w-5" />
          {prog.done ? "Done" : "Back to home"}
        </Button>
        <div className="flex gap-2">
          <Button
            block
            variant="surface"
            onClick={() => router.push(`/send?recipient=${transfer.recipientId}`)}
          >
            <Repeat className="h-5 w-5" />
            Send again
          </Button>
          <Button block variant="surface" onClick={() => {}}>
            <Share2 className="h-5 w-5" />
            Share
          </Button>
        </div>
      </div>
    </div>
  );
}

function JourneyTrack({
  country,
  overall,
  done,
}: {
  country: import("@/lib/types").CountryCode;
  overall: number;
  done: boolean;
}) {
  return (
    <div className="mt-8 px-1">
      <div className="relative flex items-center">
        <Flag code="US" size={34} className="z-10 ring-2 ring-white/30" />
        <div className="relative mx-2 h-1.5 flex-1 rounded-full bg-white/15">
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full bg-brand"
            animate={{ width: `${overall * 100}%` }}
            transition={{ ease: "linear", duration: 0.4 }}
          />
          <motion.div
            className="absolute top-1/2 z-10"
            animate={{ left: `${overall * 100}%` }}
            transition={{ ease: "linear", duration: 0.4 }}
            style={{ translateX: "-50%", translateY: "-50%" }}
          >
            <span className="relative grid h-8 w-8 place-items-center rounded-full bg-brand text-forest shadow-pop">
              {!done && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-50" />
              )}
              <Send className="relative h-4 w-4" />
            </span>
          </motion.div>
        </div>
        <Flag code={country} size={34} className="z-10 ring-2 ring-white/30" />
      </div>
    </div>
  );
}

function DetailRow({
  label,
  value,
  bold,
}: {
  label: string;
  value: React.ReactNode;
  bold?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-sm text-muted">{label}</span>
      <span
        className={`tnum text-sm ${bold ? "font-bold text-ink" : "font-medium text-ink"}`}
      >
        {value}
      </span>
    </div>
  );
}
