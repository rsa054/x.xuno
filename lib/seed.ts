import { CORRIDORS, planById, quote } from "./fx";
import type {
  AppNotification,
  Recipient,
  Recurring,
  Transfer,
  Vault,
} from "./types";

const DAY = 24 * 60 * 60 * 1000;

export const AVATAR_COLORS = [
  "#07b675",
  "#3b82f6",
  "#f5a524",
  "#8b5cf6",
  "#e5484d",
  "#0ea5e9",
  "#ec4899",
  "#14b8a6",
];

export function seedRecipients(): Recipient[] {
  return [
    {
      id: "rcp_sita",
      name: "Sita Gurung",
      country: "NP",
      currency: "NPR",
      method: "wallet",
      bank: "eSewa Wallet",
      accountMasked: "•••• 4821",
      relationship: "Mother",
      color: "#07b675",
    },
    {
      id: "rcp_aarav",
      name: "Aarav Sharma",
      country: "IN",
      currency: "INR",
      method: "bank",
      bank: "HDFC Bank",
      accountMasked: "•••• 7390",
      relationship: "Brother",
      color: "#3b82f6",
    },
    {
      id: "rcp_nimal",
      name: "Nimal Perera",
      country: "LK",
      currency: "LKR",
      method: "bank",
      bank: "Commercial Bank",
      accountMasked: "•••• 1265",
      relationship: "Friend",
      color: "#f5a524",
    },
    {
      id: "rcp_rahim",
      name: "Rahim Ahmed",
      country: "BD",
      currency: "BDT",
      method: "bank",
      bank: "BRAC Bank",
      accountMasked: "•••• 9034",
      relationship: "Father",
      color: "#8b5cf6",
    },
  ];
}

let refCounter = 4810;
function nextRef() {
  refCounter += 7;
  return `XW-${refCounter}`;
}

function pastTransfer(
  recipient: Recipient,
  sendUsd: number,
  daysAgo: number,
  note?: string,
): Transfer {
  const q = quote(sendUsd, recipient.country as Exclude<typeof recipient.country, "US">);
  const startedAt = Date.now() - daysAgo * DAY;
  return {
    id: `txn_${recipient.id}_${daysAgo}`,
    ref: nextRef(),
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
    createdAt: startedAt,
    startedAt,
  };
}

export function seedTransfers(recipients: Recipient[]): Transfer[] {
  const [sita, aarav, nimal] = recipients;
  return [
    pastTransfer(sita, 200, 6, "Monthly support 💚"),
    pastTransfer(aarav, 350, 13, "Tuition"),
    pastTransfer(nimal, 120, 27, "Happy birthday!"),
    pastTransfer(sita, 200, 36, "Monthly support 💚"),
  ];
}

export function seedVaults(): Vault[] {
  const plan = planById("m6");
  return [
    {
      id: "vault_1",
      planId: plan.id,
      name: "Emergency fund",
      principal: 1500,
      apy: plan.apy,
      termMonths: plan.termMonths,
      createdAt: Date.now() - 41 * DAY,
      maturityAt: Date.now() - 41 * DAY + plan.termMonths * 30 * DAY,
    },
  ];
}

export function seedRecurring(recipients: Recipient[]): Recurring[] {
  const sita = recipients[0];
  return [
    {
      id: "rec_1",
      recipientId: sita.id,
      recipientName: sita.name,
      country: sita.country,
      amountUsd: 200,
      frequency: "monthly",
      nextRunAt: Date.now() + 9 * DAY,
      active: true,
      streak: 7,
    },
  ];
}

export function seedNotifications(): AppNotification[] {
  const MIN = 60 * 1000;
  const HOUR = 60 * MIN;
  return [
    {
      id: "ntf_seed_rate",
      kind: "rate",
      title: "Rate alert · USD → NPR",
      body: "The rate just hit रू 133.62. A good moment to send to Nepal.",
      createdAt: Date.now() - 22 * MIN,
      read: false,
    },
    {
      id: "ntf_seed_vault",
      kind: "vault",
      title: "Your vault is growing",
      body: "Emergency fund has earned $8.40 in interest so far. Keep it up!",
      createdAt: Date.now() - 5 * HOUR,
      read: false,
    },
    {
      id: "ntf_seed_recurring",
      kind: "recurring",
      title: "Recurring transfer coming up",
      body: "Your monthly $200 to Sita Gurung is scheduled in 9 days.",
      createdAt: Date.now() - 1 * DAY,
      read: true,
    },
    {
      id: "ntf_seed_welcome",
      kind: "system",
      title: "Welcome to x.xuno 👋",
      body: "Send money home in minutes — and watch every dollar move in real time.",
      createdAt: Date.now() - 3 * DAY,
      read: true,
    },
  ];
}

export const STARTING_BALANCE = 4820.0;

void CORRIDORS;
