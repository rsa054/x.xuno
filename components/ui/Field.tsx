import { cn } from "@/lib/utils";

export function Field({
  label,
  hint,
  className,
  children,
}: {
  label?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={cn("block", className)}>
      {label && (
        <span className="mb-1.5 block text-sm font-semibold text-muted">
          {label}
        </span>
      )}
      {children}
      {hint && <span className="mt-1.5 block text-xs text-faint">{hint}</span>}
    </label>
  );
}

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full h-12 rounded-2xl border border-line bg-surface px-4 text-[15px] text-ink",
        "placeholder:text-faint outline-none transition-shadow",
        "focus:border-brand focus:shadow-glow",
        className,
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "w-full h-12 rounded-2xl border border-line bg-surface px-4 text-[15px] text-ink",
        "outline-none transition-shadow focus:border-brand focus:shadow-glow appearance-none",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
