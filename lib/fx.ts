import type {
  Corridor,
  Country,
  CountryCode,
  Currency,
  VaultPlan,
} from "./types";

export const SOURCE: Country = {
  code: "US",
  name: "United States",
  currency: "USD",
  flag: "🇺🇸",
  dial: "+1",
};

export const COUNTRIES: Record<CountryCode, Country> = {
  US: SOURCE,
  NP: { code: "NP", name: "Nepal", currency: "NPR", flag: "🇳🇵", dial: "+977" },
  IN: { code: "IN", name: "India", currency: "INR", flag: "🇮🇳", dial: "+91" },
  LK: { code: "LK", name: "Sri Lanka", currency: "LKR", flag: "🇱🇰", dial: "+94" },
  BD: { code: "BD", name: "Bangladesh", currency: "BDT", flag: "🇧🇩", dial: "+880" },
};

/** Destination corridors from the USA. Rates are illustrative mid-market values. */
export const CORRIDORS: Record<Exclude<CountryCode, "US">, Corridor> = {
  NP: {
    to: "NP",
    currency: "NPR",
    rate: 133.62,
    speed: "Within minutes",
    methods: ["bank", "wallet", "cash"],
  },
  IN: {
    to: "IN",
    currency: "INR",
    rate: 83.18,
    speed: "Within minutes",
    methods: ["bank", "wallet"],
  },
  LK: {
    to: "LK",
    currency: "LKR",
    rate: 304.9,
    speed: "Within an hour",
    methods: ["bank", "cash"],
  },
  BD: {
    to: "BD",
    currency: "BDT",
    rate: 117.45,
    speed: "Within minutes",
    methods: ["bank", "wallet", "cash"],
  },
};

export const DEST_CODES: Exclude<CountryCode, "US">[] = ["NP", "IN", "LK", "BD"];

export const CURRENCY_SYMBOL: Record<Currency, string> = {
  USD: "$",
  NPR: "रू",
  INR: "₹",
  LKR: "Rs",
  BDT: "৳",
};

export const CURRENCY_DECIMALS: Record<Currency, number> = {
  USD: 2,
  NPR: 0,
  INR: 2,
  LKR: 0,
  BDT: 0,
};

/**
 * x.xuno's transparent fee model:
 *   flat $1.20 + 0.45% of the amount, capped at $14.
 * No exchange-rate markup — we always use the mid-market rate.
 */
export const FEE_FLAT = 1.2;
export const FEE_PCT = 0.0045;
export const FEE_CAP = 14;

export function calcFee(sendUsd: number): number {
  const fee = FEE_FLAT + sendUsd * FEE_PCT;
  return Math.min(FEE_CAP, Math.round(fee * 100) / 100);
}

/** What a typical bank would charge for the same transfer (for the comparison strip). */
export function bankCost(sendUsd: number): { fee: number; markupPct: number } {
  return { fee: 38, markupPct: 0.032 };
}

export interface Quote {
  sendUsd: number;
  fee: number;
  totalUsd: number;
  rate: number;
  receiveAmount: number;
  currency: Currency;
}

export function quote(sendUsd: number, to: Exclude<CountryCode, "US">): Quote {
  const corridor = CORRIDORS[to];
  const fee = calcFee(sendUsd);
  const receiveAmount = round(sendUsd * corridor.rate, CURRENCY_DECIMALS[corridor.currency]);
  return {
    sendUsd,
    fee,
    totalUsd: round(sendUsd + fee, 2),
    rate: corridor.rate,
    receiveAmount,
    currency: corridor.currency,
  };
}

export function round(n: number, decimals: number) {
  const f = Math.pow(10, decimals);
  return Math.round(n * f) / f;
}

export const VAULT_PLANS: VaultPlan[] = [
  {
    id: "flex",
    label: "Flexible",
    apy: 0.041,
    termMonths: 0,
    blurb: "Withdraw anytime. Interest paid daily.",
  },
  {
    id: "m3",
    label: "3-month fixed",
    apy: 0.048,
    termMonths: 3,
    blurb: "Locked for 3 months for a higher rate.",
  },
  {
    id: "m6",
    label: "6-month fixed",
    apy: 0.053,
    termMonths: 6,
    blurb: "Locked for 6 months. Great middle ground.",
  },
  {
    id: "m12",
    label: "12-month fixed",
    apy: 0.06,
    termMonths: 12,
    blurb: "Best rate. Locked for a full year.",
  },
];

export function planById(id: string) {
  return VAULT_PLANS.find((p) => p.id === id) ?? VAULT_PLANS[0];
}
