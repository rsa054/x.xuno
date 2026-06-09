import { BottomNav } from "@/components/BottomNav";
import { HydrationGate } from "@/components/HydrationGate";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { NotificationSimulator } from "@/components/Notifications";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <HydrationGate>
      <ServiceWorkerRegister />
      <NotificationSimulator />
      <div className="app-shell pb-32">{children}</div>
      <BottomNav />
    </HydrationGate>
  );
}
