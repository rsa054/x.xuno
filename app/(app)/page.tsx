"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, RotateCcw } from "lucide-react";
import { useApp } from "@/lib/store";
import { Avatar } from "@/components/ui/Avatar";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { Divider } from "@/components/ui/Card";
import { SectionHeader } from "@/components/common";
import { TransferRow } from "@/components/TransferRow";
import { NotificationBell } from "@/components/Notifications";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Wordmark } from "@/components/Brand";
import {
  ActiveTransfers,
  BalanceCard,
  QuickSendStrip,
  RateTicker,
  VaultTeaser,
} from "@/components/home";

export default function HomePage() {
  const user = useApp((s) => s.user);
  const transfers = useApp((s) => s.transfers);
  const recent = transfers.slice(0, 4);

  return (
    <div className="space-y-8">
      <HomeHeader />

      <section className="px-6">
        <BalanceCard />
      </section>

      <section className="px-6">
        <ActiveTransfers />
      </section>

      <section className="px-6">
        <SectionHeader title="Send again" />
        <QuickSendStrip />
      </section>

      <section className="px-6">
        <RateTicker />
      </section>

      <section className="px-6">
        <VaultTeaser />
      </section>

      <section className="px-6">
        <SectionHeader
          title="Recent activity"
          action={
            <Link href="/activity" className="text-sm font-semibold text-brand-strong">
              See all
            </Link>
          }
        />
        <div className="overflow-hidden rounded-3xl bg-surface border border-line/60 shadow-card divide-y divide-line">
          {recent.map((t) => (
            <TransferRow key={t.id} transfer={t} />
          ))}
        </div>
      </section>

      <p className="px-6 text-center text-xs text-faint">
        {user ? `Signed in as ${user.email}` : ""} · simulation mode
      </p>
    </div>
  );
}

function HomeHeader() {
  const user = useApp((s) => s.user);
  const logout = useApp((s) => s.logout);
  const resetAll = useApp((s) => s.resetAll);
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const greeting = getGreeting();

  return (
    <>
      <header className="flex items-center gap-3 px-6 pt-14 pb-1">
        <button onClick={() => setOpen(true)} className="active:scale-95 transition-transform">
          <Avatar name={user?.name ?? "U"} color={user?.color} size={48} />
        </button>
        <div className="flex-1">
          <p className="text-sm text-muted">{greeting},</p>
          <p className="text-lg font-bold tracking-tight text-forest">
            {user?.name?.split(" ")[0] ?? "there"}
          </p>
        </div>
        <NotificationBell />
      </header>

      <Sheet open={open} onClose={() => setOpen(false)} title="Account">
        <div className="flex items-center gap-3 rounded-2xl bg-surface border border-line p-4">
          <Avatar name={user?.name ?? "U"} color={user?.color} size={48} />
          <div>
            <p className="font-bold text-ink">{user?.name}</p>
            <p className="text-sm text-muted">{user?.email}</p>
          </div>
        </div>

        <div className="mt-6">
          <p className="mb-2 px-1 text-[13px] font-bold uppercase tracking-[0.08em] text-faint">
            Appearance
          </p>
          <ThemeToggle />
        </div>

        <div className="mt-6 space-y-2.5">
          <Button
            variant="surface"
            block
            size="lg"
            onClick={() => {
              resetAll();
              setOpen(false);
              router.replace("/login");
            }}
          >
            <RotateCcw className="h-5 w-5" />
            Reset demo data
          </Button>
          <Button
            variant="danger"
            block
            size="lg"
            onClick={() => {
              logout();
              router.replace("/login");
            }}
          >
            <LogOut className="h-5 w-5" />
            Sign out
          </Button>
        </div>
        <Divider className="my-5" />
        <p className="text-center text-xs text-faint">
          <Wordmark className="text-faint" /> · demo build v0.2
        </p>
      </Sheet>
    </>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}
