"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { planById, quote } from "./fx";
import {
  seedNotifications,
  seedRecipients,
  seedRecurring,
  seedTransfers,
  seedVaults,
  STARTING_BALANCE,
} from "./seed";
import { vaultValue } from "./vault";
import { STAGES } from "./simulate";
import { uid } from "./utils";

const DELIVERY_MS = STAGES[STAGES.length - 1].at;
import { initialsOf } from "./format";
import type {
  AppNotification,
  CountryCode,
  Currency,
  Frequency,
  NotificationKind,
  PayoutMethod,
  Recipient,
  Recurring,
  Transfer,
  User,
  Vault,
  VaultTermId,
} from "./types";
import { fmtMoney } from "./format";

export interface NewTransferInput {
  recipient: Recipient;
  sendUsd: number;
  note?: string;
}

export interface NewRecipientInput {
  name: string;
  country: CountryCode;
  currency: Currency;
  method: PayoutMethod;
  bank: string;
  accountMasked: string;
  relationship: string;
  color: string;
}

interface AppState {
  hydrated: boolean;
  user: User | null;
  balanceUsd: number;
  recipients: Recipient[];
  transfers: Transfer[];
  vaults: Vault[];
  recurring: Recurring[];
  notifications: AppNotification[];

  login: (name: string, email: string, color: string) => void;
  logout: () => void;
  topUp: (usd: number) => void;

  addRecipient: (input: NewRecipientInput) => Recipient;
  createTransfer: (input: NewTransferInput) => Transfer;

  openVault: (planId: VaultTermId, principal: number, name: string) => Vault;
  closeVault: (id: string) => number;

  addRecurring: (
    recipient: Recipient,
    amountUsd: number,
    frequency: Frequency,
  ) => Recurring;
  toggleRecurring: (id: string) => void;
  removeRecurring: (id: string) => void;

  addNotification: (n: {
    id?: string;
    kind: NotificationKind;
    title: string;
    body: string;
    href?: string;
  }) => void;
  markNotificationsRead: () => void;
  syncDeliveredNotifications: () => void;

  resetAll: () => void;
}

function freshData() {
  const recipients = seedRecipients();
  return {
    balanceUsd: STARTING_BALANCE,
    recipients,
    transfers: seedTransfers(recipients),
    vaults: seedVaults(),
    recurring: seedRecurring(recipients),
    notifications: seedNotifications(),
  };
}

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      user: null,
      ...freshData(),

      login: (name, email, color) =>
        set({
          user: { name, email, color, initials: initialsOf(name) },
        }),

      logout: () => set({ user: null }),

      topUp: (usd) => set((s) => ({ balanceUsd: round2(s.balanceUsd + usd) })),

      addRecipient: (input) => {
        const recipient: Recipient = { id: uid("rcp"), ...input };
        set((s) => ({ recipients: [recipient, ...s.recipients] }));
        return recipient;
      },

      createTransfer: (input) => {
        const { recipient, sendUsd, note } = input;
        const q = quote(
          sendUsd,
          recipient.country as Exclude<CountryCode, "US">,
        );
        const now = Date.now();
        const transfer: Transfer = {
          id: uid("txn"),
          ref: `XW-${String(now).slice(-6)}`,
          recipientId: recipient.id,
          recipientName: recipient.name,
          country: recipient.country,
          currency: recipient.currency,
          sendUsd,
          fee: q.fee,
          totalUsd: q.totalUsd,
          rate: q.rate,
          receiveAmount: q.receiveAmount,
          method: recipient.method,
          note,
          createdAt: now,
          startedAt: now,
        };
        set((s) => ({
          transfers: [transfer, ...s.transfers],
          balanceUsd: round2(s.balanceUsd - q.totalUsd),
          notifications: [
            {
              id: `ntf_init_${transfer.id}`,
              kind: "transfer" as const,
              title: "Transfer on its way",
              body: `${fmtMoney(transfer.totalUsd)} to ${transfer.recipientName} is being processed. Track it live.`,
              createdAt: now,
              read: false,
              href: `/track/${transfer.id}`,
            },
            ...s.notifications,
          ],
        }));
        return transfer;
      },

      openVault: (planId, principal, name) => {
        const plan = planById(planId);
        const now = Date.now();
        const vault: Vault = {
          id: uid("vault"),
          planId: plan.id,
          name,
          principal,
          apy: plan.apy,
          termMonths: plan.termMonths,
          createdAt: now,
          maturityAt:
            plan.termMonths > 0
              ? now + plan.termMonths * 30 * 24 * 60 * 60 * 1000
              : null,
        };
        set((s) => ({
          vaults: [vault, ...s.vaults],
          balanceUsd: round2(s.balanceUsd - principal),
        }));
        return vault;
      },

      closeVault: (id) => {
        const vault = get().vaults.find((v) => v.id === id);
        if (!vault) return 0;
        const payout = round2(vaultValue(vault));
        set((s) => ({
          vaults: s.vaults.filter((v) => v.id !== id),
          balanceUsd: round2(s.balanceUsd + payout),
        }));
        return payout;
      },

      addRecurring: (recipient, amountUsd, frequency) => {
        const next = nextRunFor(frequency);
        const rec: Recurring = {
          id: uid("rec"),
          recipientId: recipient.id,
          recipientName: recipient.name,
          country: recipient.country,
          amountUsd,
          frequency,
          nextRunAt: next,
          active: true,
          streak: 0,
        };
        set((s) => ({ recurring: [rec, ...s.recurring] }));
        return rec;
      },

      toggleRecurring: (id) =>
        set((s) => ({
          recurring: s.recurring.map((r) =>
            r.id === id ? { ...r, active: !r.active } : r,
          ),
        })),

      removeRecurring: (id) =>
        set((s) => ({ recurring: s.recurring.filter((r) => r.id !== id) })),

      addNotification: (n) => {
        const id = n.id ?? uid("ntf");
        set((s) => {
          if (s.notifications.some((x) => x.id === id)) return s;
          return {
            notifications: [
              {
                id,
                kind: n.kind,
                title: n.title,
                body: n.body,
                href: n.href,
                createdAt: Date.now(),
                read: false,
              },
              ...s.notifications,
            ].slice(0, 40),
          };
        });
      },

      markNotificationsRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),

      /** Lazily emits a "delivered" notification once a transfer has settled. */
      syncDeliveredNotifications: () => {
        const now = Date.now();
        const { transfers, notifications } = get();
        const additions: AppNotification[] = [];
        for (const t of transfers) {
          const settled = now - t.startedAt >= DELIVERY_MS;
          const id = `ntf_done_${t.id}`;
          if (settled && !notifications.some((n) => n.id === id)) {
            additions.push({
              id,
              kind: "delivered",
              title: "Money delivered ✅",
              body: `${fmtMoney(t.receiveAmount, t.currency)} reached ${t.recipientName}.`,
              createdAt: t.startedAt + DELIVERY_MS,
              read: false,
              href: `/track/${t.id}`,
            });
          }
        }
        if (additions.length) {
          set((s) => ({
            notifications: [...additions, ...s.notifications]
              .sort((a, b) => b.createdAt - a.createdAt)
              .slice(0, 40),
          }));
        }
      },

      resetAll: () => set({ user: null, ...freshData() }),
    }),
    {
      name: "xuno-store-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        user: s.user,
        balanceUsd: s.balanceUsd,
        recipients: s.recipients,
        transfers: s.transfers,
        vaults: s.vaults,
        recurring: s.recurring,
        notifications: s.notifications,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) state.hydrated = true;
      },
    },
  ),
);

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

function nextRunFor(freq: Frequency) {
  const DAY = 24 * 60 * 60 * 1000;
  const days = freq === "weekly" ? 7 : freq === "biweekly" ? 14 : 30;
  return Date.now() + days * DAY;
}

/** Selector helpers */
export function recipientById(id: string) {
  return useApp.getState().recipients.find((r) => r.id === id);
}
