"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/atoms/Button";

interface AccountDetailsCardProps {
  username: string;
  initialName: string;
  initialPhone: string;
  onSaved?: (next: { name: string; phone: string; message: string }) => void;
}

const INPUT_CLASS =
  "w-full bg-surface text-main placeholder:text-subtle border border-line rounded-btn px-3 py-2 text-sm focus:outline-none focus:border-brand";

export function AccountDetailsCard({
  username,
  initialName,
  initialPhone,
  onSaved,
}: AccountDetailsCardProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setIsError(false);
    setSaving(true);

    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        setIsError(true);
        setMessage(json.message || "Profile သိမ်းဆည်း၍ မရပါ");
        return;
      }

      const nextName = json.data.name;
      const nextPhone = json.data.phone;
      setName(nextName);
      setPhone(nextPhone);
      setIsError(false);
      router.refresh();
      onSaved?.({
        name: nextName,
        phone: nextPhone,
        message: "Profile အချက်အလက်များ သိမ်းဆည်းပြီးပါပြီ",
      });
    } catch {
      setIsError(true);
      setMessage("Network error ဖြစ်နေပါသည်");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="bg-surface text-main border border-line rounded-card p-5 sm:p-6 space-y-4">
      <div className="border-b border-line pb-3">
        <h2 className="text-base font-bold text-main">Account Details</h2>
        <p className="text-xs text-subtle mt-0.5">
          အမည်နှင့် ဖုန်းနံပါတ်ကို ပြင်ဆင်နိုင်ပါသည် (Username ကို ပြောင်း၍မရပါ)
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label className="block text-xs font-medium text-subtle">
            Username
          </label>
          <input
            type="text"
            value={username || "-"}
            disabled
            className={`${INPUT_CLASS} bg-muted/60 text-subtle cursor-not-allowed`}
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-subtle">
            အမည် (Full Name)
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-subtle">
            ဖုန်းနံပါတ် (Phone)
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            className={INPUT_CLASS}
          />
        </div>

        <Button type="submit" disabled={saving} className="w-full min-h-10">
          {saving ? "သိမ်းဆည်းနေပါသည်..." : "Profile သိမ်းရန်"}
        </Button>

        {message && isError && (
          <p className="text-sm font-medium text-danger">{message}</p>
        )}
      </form>
    </section>
  );
}
