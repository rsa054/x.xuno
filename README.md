# x.xuno

A mobile-first PWA that reimagines international money transfers — send from the
**USA to Nepal 🇳🇵, India 🇮🇳, Sri Lanka 🇱🇰 and Bangladesh 🇧🇩**, hold balances,
and grow them in fixed-deposit vaults. Everything is **simulated** (no real money,
no backend) so you can watch the whole experience end-to-end.

## What it does

- **Send money** — multi-step flow with a live keypad, a transparent route & fee
  map (mid-market rate, 0% markup, bank-savings comparison), and a slide-to-send
  confirm.
- **Live tracking** — every transfer animates through 5 stages (received →
  converting → in transit → arriving → delivered) over ~45s, with a money-in-motion
  journey track, ETA, and confetti on delivery.
- **Wallet** — hold a USD balance, top it up, see available vs. growing funds.
- **Vaults (fixed deposits)** — open Flexible / 3 / 6 / 12-month vaults earning up
  to 6% APY, with interest that accrues every second and maturity tracking.
- **Recipients & recurring** — saved recipients plus recurring "family remittance"
  transfers with streaks and reminders.
- **Installable PWA** — manifest, generated icons, offline service worker.

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** (theme-driven design system, "clean & bright" forest-green)
- **Framer Motion** for transitions, the keypad, slide-to-confirm, and tracking
- **Zustand** (+ `persist` to localStorage) — all app state lives client-side
- **Serwist** (`@serwist/next`) for the PWA service worker
- **sonner** for toasts, **lucide-react** for icons

## Architecture

```
app/
  (app)/            # tabbed shell (home, wallet, vaults, activity, recipients) + bottom nav
  send/             # full-screen send flow
  track/[id]/       # full-screen live tracking
  login/            # mock login / onboarding
  sw.ts             # service worker source
  manifest.ts       # PWA manifest
components/         # UI primitives (ui/) + feature components
lib/                # domain layer
  fx.ts             # corridors, rates, fee model, vault plans
  store.ts          # Zustand store + actions
  simulate.ts       # transfer stage timeline / progress engine
  vault.ts          # interest accrual math
  seed.ts           # demo recipients/transfers/vaults/recurring
scripts/
  gen-icons.mjs     # generates PWA PNG icons (no deps)
  shot.mjs          # CDP screenshot helper (dev only)
```

State is persisted to `localStorage` under `xuno-store-v1`. Use the avatar menu →
**Reset demo data** to start fresh.

## Run

```bash
pnpm dev      # http://localhost:3000  (Turbopack; SW disabled in dev)
pnpm build    # production build (uses --webpack so Serwist can bundle the SW)
pnpm start    # serve the production build (PWA installable here)
```

> Note: `build`/`start` use webpack because `@serwist/next` doesn't support
> Turbopack builds yet. `dev` stays on Turbopack for speed.

## Notes

This is a front-end simulation. Exchange rates, fees, interest, and transfer
timings are illustrative and compressed for demo purposes — no real financial
transactions occur.
