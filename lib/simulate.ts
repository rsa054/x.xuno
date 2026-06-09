import type { Transfer, TransferStageId } from "./types";

export interface StageDef {
  id: TransferStageId;
  /** ms after startedAt that this stage *begins* */
  at: number;
  title: string;
  /** present-tense, shown while active */
  active: string;
  /** past-tense, shown once complete */
  done: string;
  icon: string; // lucide icon name
}

/**
 * Compressed, demo-friendly timeline (~45s end to end) so the user can
 * actually watch the money move. Each real corridor would take minutes.
 */
export const STAGES: StageDef[] = [
  {
    id: "received",
    at: 0,
    title: "Payment received",
    active: "Confirming your payment…",
    done: "We received your money",
    icon: "Wallet",
  },
  {
    id: "converting",
    at: 6_000,
    title: "Converting currency",
    active: "Converting at the mid-market rate…",
    done: "Converted at the mid-market rate",
    icon: "RefreshCw",
  },
  {
    id: "in_transit",
    at: 16_000,
    title: "On its way",
    active: "Sending to our local partner…",
    done: "Sent to our local partner",
    icon: "Send",
  },
  {
    id: "arriving",
    at: 30_000,
    title: "Arriving",
    active: "Local bank is processing the payout…",
    done: "Local bank processed the payout",
    icon: "Landmark",
  },
  {
    id: "delivered",
    at: 42_000,
    title: "Delivered",
    active: "Depositing to your recipient…",
    done: "Money delivered",
    icon: "CheckCircle2",
  },
];

export const TOTAL_DURATION = STAGES[STAGES.length - 1].at + 3_000;

export interface TransferProgress {
  /** index of the currently-active stage (0..n-1) */
  index: number;
  stage: StageDef;
  /** 0..1 overall progress across the whole timeline */
  overall: number;
  /** 0..1 progress within the current stage */
  withinStage: number;
  done: boolean;
  /** epoch ms of estimated delivery */
  etaAt: number;
  elapsed: number;
}

export function progressOf(
  transfer: Pick<Transfer, "startedAt">,
  now: number = Date.now(),
): TransferProgress {
  const elapsed = Math.max(0, now - transfer.startedAt);
  const etaAt = transfer.startedAt + STAGES[STAGES.length - 1].at;

  let index = 0;
  for (let i = 0; i < STAGES.length; i++) {
    if (elapsed >= STAGES[i].at) index = i;
  }

  const done = elapsed >= STAGES[STAGES.length - 1].at;
  const start = STAGES[index].at;
  const next = index < STAGES.length - 1 ? STAGES[index + 1].at : TOTAL_DURATION;
  const withinStage = next > start ? clamp01((elapsed - start) / (next - start)) : 1;

  const overall = done ? 1 : clamp01(elapsed / STAGES[STAGES.length - 1].at);

  return {
    index,
    stage: STAGES[index],
    overall,
    withinStage,
    done,
    etaAt,
    elapsed,
  };
}

export function isSettled(transfer: Pick<Transfer, "startedAt">, now = Date.now()) {
  return now - transfer.startedAt >= STAGES[STAGES.length - 1].at;
}

function clamp01(n: number) {
  return Math.min(1, Math.max(0, n));
}
