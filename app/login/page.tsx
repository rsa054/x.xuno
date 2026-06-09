"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Zap, TrendingUp } from "lucide-react";
import { useApp } from "@/lib/store";
import { useHydrated } from "@/lib/hooks";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Avatar } from "@/components/ui/Avatar";
import { BrandMark, Wordmark } from "@/components/Brand";

const PERSONAS = [
  { name: "Alex Rivera", email: "marketing@xuno.co", color: "#07b675" },
  { name: "Priya Nair", email: "priya@example.com", color: "#3b82f6" },
  { name: "Bishal Thapa", email: "bishal@example.com", color: "#f5a524" },
];

export default function LoginPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const user = useApp((s) => s.user);
  const login = useApp((s) => s.login);

  const [name, setName] = useState(PERSONAS[0].name);
  const [email, setEmail] = useState(PERSONAS[0].email);
  const [color, setColor] = useState(PERSONAS[0].color);

  useEffect(() => {
    if (hydrated && user) router.replace("/");
  }, [hydrated, user, router]);

  const submit = () => {
    if (!name.trim()) return;
    login(name.trim(), email.trim() || "you@xuno.co", color);
    router.replace("/");
  };

  return (
    <div className="app-shell min-h-[100dvh] flex flex-col">
      {/* Hero */}
      <div className="grain-forest relative overflow-hidden px-6 pt-16 pb-10 text-white">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-7 flex items-center gap-2.5">
            <BrandMark size={40} className="rounded-2xl" />
            <Wordmark className="text-xl text-white" />
          </div>
          <h1 className="text-[2rem] font-bold leading-tight">
            Send money home,
            <br />
            <span className="text-brand">without the markup.</span>
          </h1>
          <p className="mt-3 max-w-[18rem] text-white/70">
            Real mid-market rates to Nepal, India, Sri Lanka & Bangladesh. Watch
            every dollar move in real time.
          </p>
        </motion.div>

        <div className="mt-7 flex gap-2">
          <Feature icon={<Zap className="h-4 w-4" />} label="Minutes" />
          <Feature icon={<ShieldCheck className="h-4 w-4" />} label="No FX markup" />
          <Feature icon={<TrendingUp className="h-4 w-4" />} label="Earn 6% APY" />
        </div>
      </div>

      {/* Sheet */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.1 }}
        className="-mt-6 flex-1 rounded-t-[2rem] bg-bg px-6 pt-7 pb-10"
      >
        <h2 className="text-lg font-bold text-forest">
          Continue to <Wordmark className="text-forest" />
        </h2>
        <p className="mb-5 text-sm text-muted">
          Demo mode — pick a profile or enter your own.
        </p>

        <div className="mb-5 flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1">
          {PERSONAS.map((p) => {
            const active = p.email === email;
            return (
              <button
                key={p.email}
                onClick={() => {
                  setName(p.name);
                  setEmail(p.email);
                  setColor(p.color);
                }}
                className={`flex shrink-0 items-center gap-2 rounded-2xl border px-3 py-2 transition-colors ${
                  active
                    ? "border-brand bg-brand-softer"
                    : "border-line bg-surface"
                }`}
              >
                <Avatar name={p.name} color={p.color} size={32} />
                <span className="text-sm font-semibold text-ink">
                  {p.name.split(" ")[0]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="space-y-3">
          <Field label="Full name">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
          </Field>
          <Field label="Email">
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@xuno.co"
            />
          </Field>
        </div>

        <Button block size="lg" className="mt-6" onClick={submit}>
          Continue
          <ArrowRight className="h-5 w-5" />
        </Button>
        <p className="mt-4 text-center text-xs text-faint">
          This is a simulation. No real accounts, no real money.
        </p>
      </motion.div>
    </div>
  );
}

function Feature({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90 backdrop-blur">
      {icon}
      {label}
    </div>
  );
}
