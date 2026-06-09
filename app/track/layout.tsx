import { HydrationGate } from "@/components/HydrationGate";

export default function TrackLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <HydrationGate>
      <div className="app-shell min-h-[100dvh] pb-10">{children}</div>
    </HydrationGate>
  );
}
