import type { Vault } from "./types";

const YEAR_MS = 365 * 24 * 60 * 60 * 1000;

export function accruedInterest(vault: Vault, now: number = Date.now()): number {
  const elapsed = Math.max(0, now - vault.createdAt);
  const years = elapsed / YEAR_MS;
  return vault.principal * vault.apy * years;
}

export function vaultValue(vault: Vault, now: number = Date.now()): number {
  return vault.principal + accruedInterest(vault, now);
}

export function isMatured(vault: Vault, now: number = Date.now()): boolean {
  if (vault.maturityAt == null) return true; // flexible — always withdrawable
  return now >= vault.maturityAt;
}

/** Projected total value at maturity (or after `months` for flexible). */
export function projectedValue(
  principal: number,
  apy: number,
  termMonths: number,
): number {
  const months = termMonths || 12;
  return principal + principal * apy * (months / 12);
}

export function daysUntil(ts: number, now: number = Date.now()): number {
  return Math.max(0, Math.ceil((ts - now) / (24 * 60 * 60 * 1000)));
}
