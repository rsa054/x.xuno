"use client";

import { useMemo, useState } from "react";
import { Clock } from "lucide-react";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/hooks";
import { isSettled } from "@/lib/simulate";
import { fmtDate } from "@/lib/format";
import type { Transfer } from "@/lib/types";
import { PageHeader, EmptyState } from "@/components/common";
import { TransferRow } from "@/components/TransferRow";
import { Segmented } from "@/components/ui/Segmented";

type Filter = "all" | "active" | "done";

export default function ActivityPage() {
  const transfers = useApp((s) => s.transfers);
  const now = useNow(2000);
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = useMemo(() => {
    return transfers.filter((t) => {
      if (filter === "all") return true;
      const settled = isSettled(t, now);
      return filter === "active" ? !settled : settled;
    });
  }, [transfers, filter, now]);

  const groups = useMemo(() => groupByDay(filtered), [filtered]);

  return (
    <div>
      <PageHeader title="Activity" back={false} />

      <section className="px-6">
        <Segmented
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All" },
            { value: "active", label: "In progress" },
            { value: "done", label: "Delivered" },
          ]}
        />
      </section>

      <section className="px-6 mt-5">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Clock className="h-7 w-7" />}
            title="Nothing here yet"
            body="Your transfers will show up here."
          />
        ) : (
          <div className="space-y-5">
            {groups.map((g) => (
              <div key={g.label}>
                <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-faint">
                  {g.label}
                </p>
                <div className="rounded-3xl bg-surface border border-line/60 shadow-card divide-y divide-line">
                  {g.items.map((t) => (
                    <TransferRow key={t.id} transfer={t} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function groupByDay(transfers: Transfer[]) {
  const map = new Map<string, Transfer[]>();
  for (const t of transfers) {
    const key = dayLabel(t.startedAt);
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(t);
  }
  return Array.from(map.entries()).map(([label, items]) => ({ label, items }));
}

function dayLabel(ts: number) {
  const d = new Date(ts);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return fmtDate(ts);
}
