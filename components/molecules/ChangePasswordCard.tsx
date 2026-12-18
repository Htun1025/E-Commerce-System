"use client";

import { useState } from "react";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import { Button } from "@/components/atoms/Button";

interface ChangePasswordCardProps {
  onChanged?: (message: string) => void;
}

const INPUT_CLASS =
  "w-full bg-surface text-main placeholder:text-subtle border border-line rounded-btn pl-3 pr-10 py-2 text-sm focus:outline-none focus:border-brand";

export function ChangePasswordCard({ onChanged }: ChangePasswordCardProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setIsError(false);

    if (newPassword.length < 6) {
      setIsError(true);
      setMessage("စကားဝှက်အသစ်သည် အနည်းဆုံး ၆ လုံး ရှိရပါမည်");
      return;
    }

    if (newPassword !== confirmPassword) {
      setIsError(true);
      setMessage("စကားဝှက်အသစ် နှစ်ခု မတူညီပါ");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/auth/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        setIsError(true);
        setMessage(json.message || "စကားဝှက် ပြောင်း၍ မရပါ");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
      setIsError(false);
      onChanged?.(json.message || "စကားဝှက် ပြောင်းလဲပြီးပါပြီ");
    } catch {
      setIsError(true);
      setMessage("Network error ဖြစ်နေပါသည်");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="bg-surface text-main border border-line rounded-card p-5 sm:p-6 space-y-4">
      <div className="border-b border-line pb-3 flex items-center gap-2">
        <KeyRound className="w-4 h-4 text-brand" />
        <div>
          <h2 className="text-base font-bold text-main">Change Password</h2>
          <p className="text-xs text-subtle mt-0.5">
            အကောင့်လုံခြုံရေးအတွက် စကားဝှက်အသစ် ပြောင်းလဲနိုင်ပါသည်
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label className="block text-xs font-medium text-subtle">
            လက်ရှိ စကားဝှက်
          </label>
          <div className="relative">
            <input
              type={showCurrent ? "text" : "password"}
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              className={INPUT_CLASS}
            />
            <button
              type="button"
              onClick={() => setShowCurrent((prev) => !prev)}
              aria-label={
                showCurrent
                  ? "လက်ရှိ စကားဝှက် ဖျောက်ရန်"
                  : "လက်ရှိ စကားဝှက် ကြည့်ရန်"
              }
              className="absolute inset-y-0 right-0 px-2.5 flex items-center text-subtle hover:text-main transition"
            >
              {showCurrent ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-subtle">
            စကားဝှက်အသစ် (အနည်းဆုံး ၆ လုံး)
          </label>
          <div className="relative">
            <input
              type={showNew ? "text" : "password"}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={6}
              required
              className={INPUT_CLASS}
            />
            <button
              type="button"
              onClick={() => setShowNew((prev) => !prev)}
              aria-label={
                showNew ? "စကားဝှက်အသစ် ဖျောက်ရန်" : "စကားဝှက်အသစ် ကြည့်ရန်"
              }
              className="absolute inset-y-0 right-0 px-2.5 flex items-center text-subtle hover:text-main transition"
            >
              {showNew ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-subtle">
            စကားဝှက်အသစ် ထပ်မံရိုက်ထည့်ပါ
          </label>
          <div className="relative">
            <input
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={6}
              required
              className={INPUT_CLASS}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={
                showConfirm
                  ? "အတည်ပြု စကားဝှက် ဖျောက်ရန်"
                  : "အတည်ပြု စကားဝှက် ကြည့်ရန်"
              }
              className="absolute inset-y-0 right-0 px-2.5 flex items-center text-subtle hover:text-main transition"
            >
              {showConfirm ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          disabled={saving}
          className="w-full min-h-10 bg-brand text-white hover:opacity-95"
        >
          {saving ? "ပြောင်းလဲနေပါသည်..." : "စကားဝှက် ပြောင်းရန်"}
        </Button>

        {message && isError && (
          <p className="text-sm font-medium text-danger">{message}</p>
        )}
      </form>
    </section>
  );
}
