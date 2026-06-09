import { HydrationGate } from "@/components/HydrationGate";

export default function SendLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <HydrationGate>
      <div className="app-shell min-h-[100dvh]">{children}</div>
    </HydrationGate>
  );
}
