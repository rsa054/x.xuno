"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/hooks";
import { isSettled, progressOf } from "@/lib/simulate";
import { fmtMoney, relativeTime } from "@/lib/format";
import type { Transfer } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { Flag } from "@/components/ui/Flag";

export function TransferRow({ transfer }: { transfer: Transfer }) {
  const recipient = useApp((s) =>
    s.recipients.find((r) => r.id === transfer.recipientId),
  );
  const settled = isSettled(transfer);
  const now = useNow(1000, !settled);
  const prog = progressOf(transfer, now);
  const color = recipient?.color ?? "#07b675";

  return (
    <Link href={`/track/${transfer.id}`} className="block">
      <motion.div
        whileTap={{ scale: 0.98 }}
        className="flex items-center gap-4 px-5 py-4"
      >
        <div className="relative">
          <Avatar name={transfer.recipientName} color={color} size={44} />
          <span className="absolute -bottom-1 -right-1">
            <Flag code={transfer.country} size={18} />
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-ink">
            {transfer.recipientName}
          </p>
          <p className="truncate text-[13px] text-muted">
            {prog.done ? (
              <span className="text-positive font-medium">Delivered</span>
            ) : (
              <span className="text-info font-medium">{prog.stage.title}</span>
            )}
            <span className="text-faint"> · {relativeTime(transfer.startedAt, now)}</span>
          </p>
        </div>

        <div className="text-right">
          <p className="tnum font-semibold text-ink">
            {fmtMoney(-transfer.totalUsd, "USD")}
          </p>
          <p className="tnum text-[13px] text-muted">
            {fmtMoney(transfer.receiveAmount, transfer.currency)}
          </p>
        </div>
      </motion.div>
    </Link>
  );
}
