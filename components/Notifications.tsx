"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Bell,
  Send,
  CheckCircle2,
  Sparkles,
  Repeat,
  TrendingUp,
  BellOff,
} from "lucide-react";
import { useApp } from "@/lib/store";
import { relativeTime } from "@/lib/format";
import type { AppNotification, NotificationKind } from "@/lib/types";
import { Sheet } from "@/components/ui/Sheet";
import { EmptyState } from "@/components/common";
import { cn } from "@/lib/utils";

const KIND_META: Record<
  NotificationKind,
  { icon: typeof Bell; cls: string }
> = {
  transfer: { icon: Send, cls: "bg-info/12 text-info" },
  delivered: { icon: CheckCircle2, cls: "bg-brand-soft text-forest" },
  vault: { icon: Sparkles, cls: "bg-gold/15 text-gold" },
  recurring: { icon: Repeat, cls: "bg-info/12 text-info" },
  rate: { icon: TrendingUp, cls: "bg-brand-soft text-forest" },
  system: { icon: Bell, cls: "bg-surface-2 text-muted" },
};

export function NotificationBell() {
  const notifications = useApp((s) => s.notifications);
  const markRead = useApp((s) => s.markNotificationsRead);
  const [open, setOpen] = useState(false);
  const unread = notifications.filter((n) => !n.read).length;

  const close = () => {
    setOpen(false);
    markRead();
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Notifications"
        className="relative grid h-11 w-11 place-items-center rounded-full bg-surface border border-line text-ink active:scale-95 transition-transform"
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-negative px-1 text-[11px] font-bold text-white ring-2 ring-bg"
          >
            {unread}
          </motion.span>
        )}
      </button>

      <Sheet open={open} onClose={close} title="Notifications">
        {notifications.length === 0 ? (
          <EmptyState
            icon={<BellOff className="h-7 w-7" />}
            title="All caught up"
            body="Updates about your transfers and vaults will appear here."
          />
        ) : (
          <div className="space-y-2">
            {notifications.map((n) => (
              <NotificationRow
                key={n.id}
                n={n}
                onNavigate={() => setOpen(false)}
              />
            ))}
          </div>
        )}
      </Sheet>
    </>
  );
}

function NotificationRow({
  n,
  onNavigate,
}: {
  n: AppNotification;
  onNavigate: () => void;
}) {
  const router = useRouter();
  const markRead = useApp((s) => s.markNotificationsRead);
  const meta = KIND_META[n.kind];
  const Icon = meta.icon;

  return (
    <motion.button
      layout
      whileTap={{ scale: 0.98 }}
      onClick={() => {
        if (n.href) {
          markRead();
          onNavigate();
          router.push(n.href);
        }
      }}
      className={cn(
        "flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-colors",
        n.read ? "border-line bg-surface" : "border-brand/20 bg-brand-softer",
      )}
    >
      <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full", meta.cls)}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="flex-1 truncate font-semibold text-ink">{n.title}</p>
          {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-brand" />}
        </div>
        <p className="mt-0.5 text-[13px] leading-relaxed text-muted">{n.body}</p>
        <p className="mt-1 text-xs text-faint">{relativeTime(n.createdAt)}</p>
      </div>
    </motion.button>
  );
}

/** Mount once inside the app shell — emits delivery notifications over time. */
export function NotificationSimulator() {
  const sync = useApp((s) => s.syncDeliveredNotifications);
  useEffect(() => {
    sync();
    const id = setInterval(sync, 4000);
    return () => clearInterval(id);
  }, [sync]);
  return null;
}
