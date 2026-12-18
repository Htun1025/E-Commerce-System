"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  ShieldCheck,
  Package,
  Store,
  LayoutDashboard,
  LogOut,
  UserCog,
  KeyRound,
  RefreshCw,
  AtSign,
  Phone,
  CalendarDays,
} from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { ProfileToggleButton } from "@/components/atoms/ProfileToggleButton";
import { AccountDetailsCard } from "@/components/molecules/AccountDetailsCard";
import { ChangePasswordCard } from "@/components/molecules/ChangePasswordCard";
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
  userId?: string | null;
  status: string;
  totalAmount: number;
  createdAt: string;
}

type ActiveSection = "account" | "password" | null;

const ORDER_SYNC_EVENT = "shwemart:order-created";

function normalizeOrders(raw: unknown): RecentOrderItem[] {
  const list = Array.isArray(raw)
    ? raw
    : raw && typeof raw === "object"
      ? Array.isArray((raw as Record<string, unknown>).data)
        ? ((raw as Record<string, unknown>).data as unknown[])
        : Array.isArray((raw as Record<string, unknown>).orders)
          ? ((raw as Record<string, unknown>).orders as unknown[])
          : []
      : [];

  return list
    .map((item): RecentOrderItem | null => {
      if (!item || typeof item !== "object") return null;
      const obj = item as Record<string, unknown>;
      const id = String(obj.id ?? "");
      if (!id) return null;
      return {
        id,
        userId:
          obj.userId === null || obj.userId === undefined
            ? null
            : String(obj.userId),
        status: String(obj.status ?? "PENDING"),
        totalAmount: Number(obj.totalAmount ?? obj.total ?? 0),
        createdAt: String(obj.createdAt ?? new Date().toISOString()),
      };
    })
    .filter((x): x is RecentOrderItem => x !== null)
    .slice(0, 5);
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

  const [displayName, setDisplayName] = useState(initialUser.name);
  const [displayPhone, setDisplayPhone] = useState(initialUser.phone);
  const [activeSection, setActiveSection] = useState<ActiveSection>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const [orders, setOrders] = useState<RecentOrderItem[]>(() =>
    isAdmin
      ? recentOrders.slice(0, 5)
      : recentOrders
          .filter((o) => !o.userId || o.userId === initialUser.id)
          .slice(0, 5),
  );
  const [loadingOrders, setLoadingOrders] = useState(false);

  const fetchLatestOrders = useCallback(
    async (signal?: AbortSignal) => {
      setLoadingOrders(true);
      try {
        const res = await fetch("/api/orders?limit=5", {
          credentials: "include",
          cache: "no-store",
          signal,
        });
        if (!res.ok) return;
        const json = await res.json();
        const normalized = normalizeOrders(json);
        const ownedOrders = isAdmin
          ? normalized
          : normalized.filter((o) => !o.userId || o.userId === initialUser.id);
        setOrders(ownedOrders);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          // Keep existing orders on transient network errors
        }
      } finally {
        if (!signal?.aborted) {
          setLoadingOrders(false);
        }
      }
    },
    [initialUser.id, isAdmin],
  );

  useEffect(() => {
    if (isAdmin) return;

    const controller = new AbortController();
    fetchLatestOrders(controller.signal);

    const handleFocus = () => {
      fetchLatestOrders();
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        fetchLatestOrders();
      }
    };
    const handleOrderCreated = () => {
      fetchLatestOrders();
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener(ORDER_SYNC_EVENT, handleOrderCreated);

    return () => {
      controller.abort();
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener(ORDER_SYNC_EVENT, handleOrderCreated);
    };
  }, [isAdmin, fetchLatestOrders]);

  function toggleSection(section: Exclude<ActiveSection, null>) {
    setStatusNotice(null);
    setActiveSection((prev) => (prev === section ? null : section));
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/auth/login");
    router.refresh();
  }

  const joinedDate = initialUser.createdAt
    ? new Date(initialUser.createdAt).toLocaleDateString("en-GB", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "-";

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Top Profile Header Card */}
      <section className="bg-surface text-main border border-line rounded-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0 w-full space-y-3">
          {/* Avatar + Name + Role (Always side-by-side) */}
          <div className="flex flex-row items-center gap-3.5 sm:gap-4 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-muted border border-line flex items-center justify-center text-brand shrink-0">
              <User className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-bold text-main truncate">
                  {displayName || initialUser.username}
                </h1>
                <span className="px-2.5 py-0.5 rounded-btn text-xs font-semibold bg-muted text-main border border-line inline-flex items-center gap-1 shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5 text-brand" />
                  {roleUpper || "CUSTOMER"}
                </span>
              </div>
            </div>
          </div>

          {/* 2-Column Metadata Grid (Full width on mobile so Phone doesn't clip early) */}
          <div className="grid grid-cols-2 gap-2 text-xs max-w-xl">
            <div className="flex items-center gap-1.5 min-w-0 rounded-btn bg-muted/70 border border-line px-2.5 py-1.5 text-main">
              <AtSign className="w-3.5 h-3.5 text-subtle shrink-0" />
              <span className="text-subtle shrink-0">User:</span>
              <span className="font-semibold truncate">
                {initialUser.username || "-"}
              </span>
            </div>

            <div className="flex items-center gap-1.5 min-w-0 rounded-btn bg-muted/70 border border-line px-2.5 py-1.5 text-main">
              <Phone className="w-3.5 h-3.5 text-subtle shrink-0" />
              <span className="text-subtle shrink-0">Phone:</span>
              <span className="font-semibold tabular-nums truncate">
                {displayPhone || "-"}
              </span>
            </div>

            <div className="col-span-2 sm:col-span-1 flex items-center gap-1.5 min-w-0 rounded-btn bg-muted/70 border border-line px-2.5 py-1.5 text-main">
              <CalendarDays className="w-3.5 h-3.5 text-subtle shrink-0" />
              <span className="text-subtle shrink-0">Joined:</span>
              <span className="font-semibold truncate">{joinedDate}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {isAdmin ? (
            <Link href="/admin-dashboard" className="shrink-0">
              <Button
                variant="outline"
                className="min-h-10 gap-1.5 whitespace-nowrap"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Admin Dashboard</span>
              </Button>
            </Link>
          ) : (
            <Link href="/store" className="shrink-0">
              <Button
                variant="outline"
                className="min-h-10 gap-1.5 whitespace-nowrap"
              >
                <Store className="w-4 h-4" />
                <span>Continue Shopping</span>
              </Button>
            </Link>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="min-h-10 px-3 py-2 rounded-btn text-xs font-medium bg-muted text-main border border-line hover:border-brand inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </section>

      {/* Single-Open Section Triggers */}
      <div className="flex flex-wrap gap-3">
        <ProfileToggleButton
          label="Account Info"
          active={activeSection === "account"}
          onClick={() => toggleSection("account")}
          icon={<UserCog className="w-4 h-4" />}
        />
        <ProfileToggleButton
          label="Password Reset"
          active={activeSection === "password"}
          onClick={() => toggleSection("password")}
          icon={<KeyRound className="w-4 h-4" />}
        />
      </div>

      {statusNotice && (
        <div className="bg-surface border border-line rounded-btn px-4 py-2.5 text-sm font-medium text-success">
          {statusNotice}
        </div>
      )}

      {/* Active Form (One at a time) */}
      {activeSection === "account" && (
        <AccountDetailsCard
          username={initialUser.username}
          initialName={displayName}
          initialPhone={displayPhone}
          onSaved={({ name, phone, message }) => {
            setDisplayName(name);
            setDisplayPhone(phone);
            setStatusNotice(message);
            setActiveSection(null);
          }}
        />
      )}

      {activeSection === "password" && (
        <ChangePasswordCard
          onChanged={(message) => {
            setStatusNotice(message);
            setActiveSection(null);
          }}
        />
      )}

      {/* Recent Orders Section */}
      {!isAdmin && (
        <section className="bg-surface text-main border border-line rounded-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-brand" />
              <h2 className="text-base font-bold text-main">Recent Orders</h2>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => fetchLatestOrders()}
                disabled={loadingOrders}
                className="text-xs text-subtle hover:text-main inline-flex items-center gap-1 disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${loadingOrders ? "animate-spin" : ""}`}
                />
                <span>Refresh</span>
              </button>
              <Link
                href="/orders"
                className="text-xs font-medium text-brand hover:underline"
              >
                All Orders →
              </Link>
            </div>
          </div>

          {orders.length === 0 ? (
            <p className="text-xs text-subtle py-2">
              မှာယူထားသော order စာရင်း မရှိသေးပါ။
            </p>
          ) : (
            <div className="divide-y divide-line text-sm">
              {orders.map((ord) => (
                <Link
                  key={ord.id}
                  href={`/orders/${ord.id}`}
                  className="py-2.5 flex items-center justify-between gap-3 hover:bg-muted/40 px-2 -mx-2 rounded-btn transition"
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
                </Link>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
