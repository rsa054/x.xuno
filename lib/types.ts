export type Currency = "USD" | "NPR" | "INR" | "LKR" | "BDT";
export type CountryCode = "US" | "NP" | "IN" | "LK" | "BD";

export interface Country {
  code: CountryCode;
  name: string;
  currency: Currency;
  flag: string;
  dial: string;
}

export interface Corridor {
  to: CountryCode;
  currency: Currency;
  /** mid-market rate: 1 USD -> X local */
  rate: number;
  /** typical delivery window copy */
  speed: string;
  /** payout methods available in this corridor */
  methods: PayoutMethod[];
}

export type PayoutMethod = "bank" | "wallet" | "cash";

export interface Recipient {
  id: string;
  name: string;
  country: CountryCode;
  currency: Currency;
  method: PayoutMethod;
  bank: string;
  accountMasked: string;
  relationship: string;
  color: string;
}

export type TransferStageId =
  | "received"
  | "converting"
  | "in_transit"
  | "arriving"
  | "delivered";

export interface Transfer {
  id: string;
  ref: string;
  recipientId: string;
  recipientName: string;
  country: CountryCode;
  currency: Currency;
  sendUsd: number; // amount debited before fee, i.e. transfer amount
  fee: number;
  totalUsd: number; // sendUsd + fee
  rate: number;
  receiveAmount: number; // in destination currency
  method: PayoutMethod;
  note?: string;
  createdAt: number;
  /** when funded; stage timeline computes from this */
  startedAt: number;
}

export type VaultTermId = "flex" | "m3" | "m6" | "m12";

export interface VaultPlan {
  id: VaultTermId;
  label: string;
  apy: number; // e.g. 0.052
  termMonths: number; // 0 = flexible
  blurb: string;
}

export interface Vault {
  id: string;
  planId: VaultTermId;
  name: string;
  principal: number; // USD
  apy: number;
  termMonths: number;
  createdAt: number;
  maturityAt: number | null;
}

export type Frequency = "weekly" | "biweekly" | "monthly";

export interface Recurring {
  id: string;
  recipientId: string;
  recipientName: string;
  country: CountryCode;
  amountUsd: number;
  frequency: Frequency;
  nextRunAt: number;
  active: boolean;
  streak: number;
}

export interface User {
  name: string;
  email: string;
  color: string;
  initials: string;
}

export type NotificationKind =
  | "transfer"
  | "delivered"
  | "vault"
  | "recurring"
  | "rate"
  | "system";

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  createdAt: number;
  read: boolean;
  href?: string;
}
