"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Plus,
  Send,
  Repeat,
  Trash2,
  Flame,
  Calendar,
} from "lucide-react";
import { useApp } from "@/lib/store";
import { COUNTRIES, CORRIDORS, DEST_CODES } from "@/lib/fx";
import { AVATAR_COLORS } from "@/lib/seed";
import { fmtMoney, fmtDate } from "@/lib/format";
import type { CountryCode, Frequency, PayoutMethod, Recipient } from "@/lib/types";
import { PageHeader, SectionHeader, EmptyState } from "@/components/common";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { Field, Input, Select } from "@/components/ui/Field";
import { Avatar } from "@/components/ui/Avatar";
import { Flag } from "@/components/ui/Flag";
import { Badge } from "@/components/ui/Misc";
import { Segmented } from "@/components/ui/Segmented";

export default function RecipientsPage() {
  return (
    <Suspense fallback={null}>
      <RecipientsInner />
    </Suspense>
  );
}

function RecipientsInner() {
  const params = useSearchParams();
  const router = useRouter();
  const recipients = useApp((s) => s.recipients);
  const recurring = useApp((s) => s.recurring);
  const toggleRecurring = useApp((s) => s.toggleRecurring);
  const removeRecurring = useApp((s) => s.removeRecurring);

  const [addOpen, setAddOpen] = useState(false);
  const [recurOpen, setRecurOpen] = useState(false);

  useEffect(() => {
    if (params.get("add") === "1") setAddOpen(true);
  }, [params]);

  return (
    <div>
      <PageHeader
        title="Recipients"
        back={false}
        right={
          <button
            onClick={() => setAddOpen(true)}
            className="grid h-10 w-10 place-items-center rounded-full bg-brand text-forest"
          >
            <Plus className="h-5 w-5" />
          </button>
        }
      />

      <section className="px-6">
        <div className="space-y-2">
          {recipients.map((r) => (
            <motion.div
              key={r.id}
              layout
              className="flex items-center gap-3 rounded-2xl bg-surface border border-line/60 px-4 py-3"
            >
              <div className="relative">
                <Avatar name={r.name} color={r.color} size={46} />
                <span className="absolute -bottom-1 -right-1">
                  <Flag code={r.country} size={18} />
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink">{r.name}</p>
                <p className="truncate text-[13px] text-muted">
                  {r.relationship} · {COUNTRIES[r.country].name}
                </p>
              </div>
              <button
                onClick={() => router.push(`/send?recipient=${r.id}`)}
                className="grid h-10 w-10 place-items-center rounded-full bg-brand-soft text-forest active:scale-95 transition-transform"
              >
                <Send className="h-[18px] w-[18px]" />
              </button>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Recurring */}
      <section className="px-6 mt-7">
        <SectionHeader
          title="Recurring transfers"
          action={
            <button
              onClick={() => setRecurOpen(true)}
              className="text-sm font-semibold text-brand-strong"
            >
              + New
            </button>
          }
        />
        {recurring.length === 0 ? (
          <EmptyState
            icon={<Repeat className="h-7 w-7" />}
            title="No recurring transfers"
            body="Automate support for family — set it once, and we'll remind you each time."
            action={
              <Button onClick={() => setRecurOpen(true)}>
                <Plus className="h-5 w-5" />
                Set up recurring
              </Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {recurring.map((r) => (
              <div
                key={r.id}
                className="rounded-3xl bg-surface border border-line/60 shadow-card p-4"
              >
                <div className="flex items-center gap-3">
                  <Flag code={r.country} size={36} />
                  <div className="flex-1">
                    <p className="font-bold text-ink">{r.recipientName}</p>
                    <p className="text-[13px] text-muted capitalize">
                      {fmtMoney(r.amountUsd)} · {r.frequency}
                    </p>
                  </div>
                  {r.streak > 0 && (
                    <Badge tone="warning">
                      <Flame className="h-3 w-3" />
                      {r.streak}
                    </Badge>
                  )}
                </div>

                <div className="mt-3 flex items-center gap-2 text-[13px] text-muted">
                  <Calendar className="h-4 w-4" />
                  Next: {fmtDate(r.nextRunAt)}
                </div>

                <div className="mt-3 flex gap-2">
                  <Button
                    block
                    size="sm"
                    variant={r.active ? "surface" : "primary"}
                    onClick={() => toggleRecurring(r.id)}
                  >
                    {r.active ? "Pause" : "Resume"}
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      removeRecurring(r.id);
                      toast("Recurring transfer removed");
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <AddRecipientSheet
        open={addOpen}
        onClose={() => {
          setAddOpen(false);
          if (params.get("add")) router.replace("/recipients");
        }}
      />
      <RecurringSheet
        open={recurOpen}
        onClose={() => setRecurOpen(false)}
        recipients={recipients}
      />
    </div>
  );
}

function AddRecipientSheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const addRecipient = useApp((s) => s.addRecipient);
  const count = useApp((s) => s.recipients.length);
  const [name, setName] = useState("");
  const [country, setCountry] = useState<CountryCode>("NP");
  const [method, setMethod] = useState<PayoutMethod>("bank");
  const [bank, setBank] = useState("");
  const [last4, setLast4] = useState("");
  const [relationship, setRelationship] = useState("");

  const methods = CORRIDORS[country as Exclude<CountryCode, "US">].methods;
  const valid = name.trim() && bank.trim() && last4.length >= 2;

  const submit = () => {
    if (!valid) return;
    addRecipient({
      name: name.trim(),
      country,
      currency: COUNTRIES[country].currency,
      method,
      bank: bank.trim(),
      accountMasked: `•••• ${last4.slice(-4)}`,
      relationship: relationship.trim() || "Family",
      color: AVATAR_COLORS[count % AVATAR_COLORS.length],
    });
    toast.success(`${name.trim()} added`);
    onClose();
    setName("");
    setBank("");
    setLast4("");
    setRelationship("");
  };

  return (
    <Sheet open={open} onClose={onClose} title="Add recipient">
      <div className="space-y-3">
        <Field label="Full name">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sita Gurung" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Country">
            <Select
              value={country}
              onChange={(e) => {
                const c = e.target.value as CountryCode;
                setCountry(c);
                setMethod(CORRIDORS[c as Exclude<CountryCode, "US">].methods[0]);
              }}
            >
              {DEST_CODES.map((c) => (
                <option key={c} value={c}>
                  {COUNTRIES[c].flag} {COUNTRIES[c].name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Payout">
            <Select
              value={method}
              onChange={(e) => setMethod(e.target.value as PayoutMethod)}
            >
              {methods.map((m) => (
                <option key={m} value={m}>
                  {m === "bank" ? "Bank account" : m === "wallet" ? "Mobile wallet" : "Cash pickup"}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label={method === "wallet" ? "Wallet provider" : "Bank name"}>
          <Input value={bank} onChange={(e) => setBank(e.target.value)} placeholder="e.g. HDFC Bank" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Account (last 4)">
            <Input
              inputMode="numeric"
              value={last4}
              maxLength={4}
              onChange={(e) => setLast4(e.target.value.replace(/\D/g, ""))}
              placeholder="1234"
            />
          </Field>
          <Field label="Relationship">
            <Input
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              placeholder="Mother"
            />
          </Field>
        </div>
      </div>
      <Button block size="lg" className="mt-5" disabled={!valid} onClick={submit}>
        Add recipient
      </Button>
    </Sheet>
  );
}

function RecurringSheet({
  open,
  onClose,
  recipients,
}: {
  open: boolean;
  onClose: () => void;
  recipients: Recipient[];
}) {
  const addRecurring = useApp((s) => s.addRecurring);
  const [recipientId, setRecipientId] = useState(recipients[0]?.id ?? "");
  const [amount, setAmount] = useState("200");
  const [frequency, setFrequency] = useState<Frequency>("monthly");

  const recipient = recipients.find((r) => r.id === recipientId) ?? recipients[0];
  const valid = recipient && Number(amount) > 0;

  const submit = () => {
    if (!valid) return;
    addRecurring(recipient, Number(amount), frequency);
    toast.success(`Recurring ${frequency} transfer to ${recipient.name.split(" ")[0]} set`);
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="Recurring transfer">
      <div className="space-y-4">
        <Field label="Recipient">
          <Select value={recipientId} onChange={(e) => setRecipientId(e.target.value)}>
            {recipients.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} · {COUNTRIES[r.country].name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Amount (USD)">
          <Input
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))}
          />
        </Field>
        <Field label="Frequency">
          <Segmented
            value={frequency}
            onChange={setFrequency}
            options={[
              { value: "weekly", label: "Weekly" },
              { value: "biweekly", label: "Biweekly" },
              { value: "monthly", label: "Monthly" },
            ]}
          />
        </Field>
      </div>
      <Button block size="lg" className="mt-5" disabled={!valid} onClick={submit}>
        <Repeat className="h-5 w-5" />
        Set up recurring
      </Button>
    </Sheet>
  );
}
