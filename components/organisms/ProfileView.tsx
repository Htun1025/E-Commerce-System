"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  ShieldCheck,
  KeyRound,
  Package,
  Store,
  LayoutDashboard,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { formatMMK } from "@/lib/formatCurrency";

export interface ProfileUserInfo {
  id: string;
  name: string;
  username: string;
  phone: string;
  role: string;
  createdAt: string;
}

export interface RecentOrderItem {
  id: string;
  status: string;
  totalAmount: number;
  createdAt: string;
}

export function ProfileView({
  initialUser,
  recentOrders = [],
}: {
  initialUser: ProfileUserInfo;
  recentOrders?: RecentOrderItem[];
}) {
  const router = useRouter();
  const roleUpper = String(initialUser.role || "").toUpperCase();
  const isAdmin = roleUpper === "ADMIN";

  // Profile Info State
  const [name, setName] = useState(initialUser.name);
  const [phone, setPhone] = useState(initialUser.phone);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileError, setProfileError] = useState(false);

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState(false);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileMsg(null);
    setProfileError(false);
    setSavingProfile(true);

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
        setProfileError(true);
        setProfileMsg(json.message || "Profile သိမ်းဆည်း၍ မရပါ");
        return;
      }

      setName(json.data.name);
      setPhone(json.data.phone);
      setProfileError(false);
      setProfileMsg("Profile အချက်အလက်များ သိမ်းဆည်းပြီးပါပြီ");
      router.refresh();
    } catch {
      setProfileError(true);
      setProfileMsg("Network error ဖြစ်နေပါသည်");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordMsg(null);
    setPasswordError(false);

    if (newPassword.length < 6) {
      setPasswordError(true);
      setPasswordMsg("စကားဝှက်အသစ်သည် အနည်းဆုံး ၆ လုံး ရှိရပါမည်");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError(true);
      setPasswordMsg("စကားဝှက်အသစ် နှစ်ခု မတူညီပါ");
      return;
    }

    setSavingPassword(true);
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
        setPasswordError(true);
        setPasswordMsg(json.message || "စကားဝှက် ပြောင်း၍ မရပါ");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordError(false);
      setPasswordMsg(json.message || "စကားဝှက် ပြောင်းလဲပြီးပါပြီ");
    } catch {
      setPasswordError(true);
      setPasswordMsg("Network error ဖြစ်နေပါသည်");
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/auth/login");
    router.refresh();
  }

  const inputClass =
    "w-full bg-surface text-main placeholder:text-subtle border border-line rounded-btn px-3 py-2 text-sm focus:outline-none focus:border-brand";

  const joinedDate = initialUser.createdAt
    ? new Date(initialUser.createdAt).toLocaleDateString("en-GB", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "-";

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Profile Header Card */}
      <section className="bg-surface text-main border border-line rounded-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-14 h-14 rounded-full bg-muted border border-line flex items-center justify-center text-brand shrink-0">
            <User className="w-7 h-7" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl font-bold text-main truncate">
                {name || initialUser.username}
              </h1>
              <span className="px-2.5 py-0.5 rounded-btn text-xs font-semibold bg-muted text-main border border-line inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-brand" />
                {roleUpper || "CUSTOMER"}
              </span>
            </div>
            <p className="text-xs text-subtle mt-1">
              @{initialUser.username || "user"} · {phone} · Joined {joinedDate}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {isAdmin ? (
            <Link href="/admin-dashboard">
              <Button variant="outline" className="min-h-10 gap-1.5">
                <LayoutDashboard className="w-4 h-4" />
                <span>Admin Dashboard</span>
              </Button>
            </Link>
          ) : (
            <Link href="/store">
              <Button variant="outline" className="min-h-10 gap-1.5">
                <Store className="w-4 h-4" />
                <span>Continue Shopping</span>
              </Button>
            </Link>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="min-h-10 px-3 py-2 rounded-btn text-xs font-medium bg-muted text-main border border-line hover:border-brand inline-flex items-center gap-1.5 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </section>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Edit Profile Details */}
        <section className="bg-surface text-main border border-line rounded-card p-5 sm:p-6 space-y-4">
          <div className="border-b border-line pb-3">
            <h2 className="text-base font-bold text-main">Account Details</h2>
            <p className="text-xs text-subtle mt-0.5">
              အမည်နှင့် ဖုန်းနံပါတ်ကို ပြင်ဆင်နိုင်ပါသည် (Username ကို
              ပြောင်း၍မရပါ)
            </p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-subtle">
                Username
              </label>
              <input
                type="text"
                value={initialUser.username || "-"}
                disabled
                className={`${inputClass} bg-muted/60 text-subtle cursor-not-allowed`}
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
                className={inputClass}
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
                className={inputClass}
              />
            </div>

            <Button
              type="submit"
              disabled={savingProfile}
              className="w-full min-h-10"
            >
              {savingProfile ? "သိမ်းဆည်းနေပါသည်..." : "Profile သိမ်းရန်"}
            </Button>

            {profileMsg && (
              <p
                className={`text-sm font-medium ${
                  profileError ? "text-danger" : "text-success"
                }`}
              >
                {profileMsg}
              </p>
            )}
          </form>
        </section>

        {/* Change Password */}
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

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-subtle">
                လက်ရှိ စကားဝှက်
              </label>
              <input
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className={inputClass}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-subtle">
                စကားဝှက်အသစ် (အနည်းဆုံး ၆ လုံး)
              </label>
              <input
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={6}
                required
                className={inputClass}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-subtle">
                စကားဝှက်အသစ် ထပ်မံရိုက်ထည့်ပါ
              </label>
              <input
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={6}
                required
                className={inputClass}
              />
            </div>

            <Button
              type="submit"
              variant="outline"
              disabled={savingPassword}
              className="w-full min-h-10"
            >
              {savingPassword ? "ပြောင်းလဲနေပါသည်..." : "စကားဝှက် ပြောင်းရန်"}
            </Button>

            {passwordMsg && (
              <p
                className={`text-sm font-medium ${
                  passwordError ? "text-danger" : "text-success"
                }`}
              >
                {passwordMsg}
              </p>
            )}
          </form>
        </section>
      </div>

      {/* Recent Orders Section (Customer / Orders available) */}
      {!isAdmin && (
        <section className="bg-surface text-main border border-line rounded-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-brand" />
              <h2 className="text-base font-bold text-main">Recent Orders</h2>
            </div>
            <Link
              href="/orders"
              className="text-xs font-medium text-brand hover:underline"
            >
              All Orders →
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-xs text-subtle py-2">
              မှာယူထားသော order စာရင်း မရှိသေးပါ။
            </p>
          ) : (
            <div className="divide-y divide-line text-sm">
              {recentOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-main truncate">
                      Order #{ord.id.slice(-6).toUpperCase()}
                    </p>
                    <p className="text-xs text-subtle">
                      {new Date(ord.createdAt).toLocaleDateString("en-GB")}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-semibold text-main">
                      {formatMMK(ord.totalAmount)}
                    </p>
                    <span className="text-xs text-subtle">{ord.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
