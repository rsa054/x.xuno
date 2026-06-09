"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  subtitle,
  back = true,
  right,
}: {
  title: string;
  subtitle?: string;
  back?: boolean;
  right?: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <header className="flex items-center gap-3 px-6 pt-14 pb-5">
      {back && (
        <button
          onClick={() => router.back()}
          aria-label="Back"
          className="grid h-11 w-11 -ml-1.5 place-items-center rounded-full bg-surface border border-line text-ink active:scale-95 transition-transform"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-2xl font-bold tracking-tight text-forest">
          {title}
        </h1>
        {subtitle && <p className="mt-0.5 truncate text-sm text-muted">{subtitle}</p>}
      </div>
      {right}
    </header>
  );
}

export function SectionHeader({
  title,
  action,
  className,
}: {
  title: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between px-1 mb-4", className)}>
      <h2 className="text-[13px] font-bold uppercase tracking-[0.08em] text-faint">
        {title}
      </h2>
      {action}
    </div>
  );
}

export function IconCircle({
  children,
  className,
  size = 44,
}: {
  children: React.ReactNode;
  className?: string;
  size?: number;
}) {
  return (
    <div
      className={cn(
        "grid place-items-center rounded-full shrink-0 bg-brand-soft text-forest",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {children}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  body?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-8 py-12 text-center">
      <div className="mb-4 grid h-16 w-16 place-items-center rounded-3xl bg-surface-2 text-faint">
        {icon}
      </div>
      <h3 className="text-base font-bold text-ink">{title}</h3>
      {body && <p className="mt-1 max-w-[16rem] text-sm text-muted">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
