"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Home, Wallet, PiggyBank, Clock, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/wallet", label: "Wallet", icon: Wallet },
  { href: "/vaults", label: "Vaults", icon: PiggyBank },
  { href: "/activity", label: "Activity", icon: Clock },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 pointer-events-none">
      <div className="mx-auto w-full max-w-[460px] pointer-events-none">
        <div className="pointer-events-auto mx-3 mb-3 pb-safe">
          <div className="relative flex items-center justify-around rounded-[1.75rem] border border-line/70 bg-surface/90 backdrop-blur-xl shadow-pop px-2 py-2">
            {TABS.slice(0, 2).map((t) => (
              <Tab key={t.href} {...t} active={isActive(pathname, t.href)} />
            ))}

            <div className="w-14 shrink-0" aria-hidden />

            {TABS.slice(2).map((t) => (
              <Tab key={t.href} {...t} active={isActive(pathname, t.href)} />
            ))}

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => router.push("/send")}
              aria-label="Send money"
              className="absolute left-1/2 -translate-x-1/2 -top-5 grid h-16 w-16 place-items-center rounded-full bg-brand text-forest shadow-pop ring-4 ring-bg"
            >
              <Plus strokeWidth={2.6} className="h-7 w-7" />
            </motion.button>
          </div>
        </div>
      </div>
    </nav>
  );
}

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

function Tab({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: typeof Home;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "relative flex w-16 flex-col items-center gap-1 py-1.5 text-[11px] font-semibold transition-colors",
        active ? "text-forest" : "text-faint hover:text-muted",
      )}
    >
      <Icon
        className="h-[22px] w-[22px]"
        strokeWidth={active ? 2.5 : 2}
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.12 : 0}
      />
      {label}
    </Link>
  );
}
