"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useApp } from "@/lib/store";
import { useHydrated } from "@/lib/hooks";
import { BrandMark } from "@/components/Brand";

export function HydrationGate({
  requireAuth = true,
  children,
}: {
  requireAuth?: boolean;
  children: React.ReactNode;
}) {
  const hydrated = useHydrated();
  const user = useApp((s) => s.user);
  const router = useRouter();

  useEffect(() => {
    if (hydrated && requireAuth && !user) {
      router.replace("/login");
    }
  }, [hydrated, requireAuth, user, router]);

  if (!hydrated || (requireAuth && !user)) {
    return <Splash />;
  }
  return <>{children}</>;
}

function Splash() {
  return (
    <div className="grain-forest fixed inset-0 grid place-items-center text-white">
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 18 }}
        className="flex flex-col items-center gap-4"
      >
        <BrandMark size={80} className="rounded-3xl shadow-pop" />
        <motion.div
          className="h-1.5 w-24 overflow-hidden rounded-full bg-white/20"
        >
          <motion.div
            className="h-full w-1/3 rounded-full bg-brand"
            animate={{ x: ["-100%", "300%"] }}
            transition={{ repeat: Infinity, duration: 1.1, ease: "easeInOut" }}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}
