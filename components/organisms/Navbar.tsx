"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  LayoutDashboard,
  Store,
  ShoppingCart,
  Package,
  User,
} from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { Button } from "@/components/atoms/Button";

interface SessionUser {
  id: string;
  name: string;
  username?: string;
  phone: string;
  role: string;
}

function NavbarInner() {
  const pathname = usePathname();
  const router = useRouter();
  const { items } = useCart();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);
  const isAdmin = String(user?.role || "").toUpperCase() === "ADMIN";

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((json) => {
        if (active) {
          setUser(json.data ?? null);
        }
      })
      .catch(() => {
        if (active) setUser(null);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setDrawerOpen(false);
    router.refresh();
    router.push("/auth/login");
  }

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-surface/95 backdrop-blur border-b border-line">
        <div className="w-full px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
          {/* Left: Drawer Trigger + Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Menu ဖွင့်ရန်"
              className="min-h-10 min-w-10 rounded-btn bg-muted text-main border border-line hover:border-brand flex items-center justify-center transition shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link
              href="/store"
              className="flex items-center gap-2 font-bold text-sm sm:text-base text-main whitespace-nowrap shrink-0"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-brand shrink-0" />
              <span>SHWE MART</span>
            </Link>
          </div>

          {/* Right: Auth + Cart */}
          <div className="flex items-center gap-2 shrink-0">
            <Link href="/cart" className="shrink-0">
              <Button variant="outline" className="min-h-10 whitespace-nowrap">
                Cart ({totalQty})
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* ဘေးကနေ Slide ပြီး ပေါ်လာမယ့် Drawer */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-200 ${
          drawerOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 bg-black/20"
        />

        <aside
          className={`fixed top-0 left-0 h-full w-[270px] max-w-[82vw] bg-surface text-main border-r border-line flex flex-col justify-between transition-transform duration-200 ease-out ${
            drawerOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div>
            <div className="h-14 px-4 border-b border-line flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-base text-main">
                <span className="w-2.5 h-2.5 rounded-full bg-brand" />
                <span>SHWE MART</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Menu ပိတ်ရန်"
                className="min-h-10 min-w-10 rounded-btn bg-muted text-main border border-line hover:border-brand flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav className="p-3 flex flex-col gap-1.5 text-sm">
              {isAdmin && (
                <Link
                  href="/admin-dashboard"
                  onClick={() => setDrawerOpen(false)}
                  className="min-h-11 px-3 py-2 rounded-btn text-main hover:bg-muted flex items-center gap-3 transition"
                >
                  <LayoutDashboard className="w-4 h-4 text-subtle" />
                  <span>Admin-Dashboard</span>
                </Link>
              )}

              <Link
                href="/store"
                onClick={() => setDrawerOpen(false)}
                className="min-h-11 px-3 py-2 rounded-btn text-main hover:bg-muted flex items-center gap-3 transition"
              >
                <Store className="w-4 h-4 text-subtle" />
                <span>Store</span>
              </Link>
              <Link
                href="/orders"
                onClick={() => setDrawerOpen(false)}
                className="min-h-11 px-3 py-2 rounded-btn text-main hover:bg-muted flex items-center gap-3 transition"
              >
                <Package className="w-4 h-4 text-subtle" />
                <span>Orders</span>
              </Link>
              <Link
                href="/cart"
                onClick={() => setDrawerOpen(false)}
                className="min-h-11 px-3 py-2 rounded-btn text-main hover:bg-muted flex items-center justify-between transition"
              >
                <span className="flex items-center gap-3">
                  <ShoppingCart className="w-4 h-4 text-subtle" />
                  <span>Cart</span>
                </span>
                <span className="text-xs font-semibold text-brand">
                  ({totalQty})
                </span>
              </Link>
              {user && (
                <Link
                  href="/profile"
                  onClick={() => setDrawerOpen(false)}
                  className="min-h-11 px-3 py-2 rounded-btn text-main hover:bg-muted flex items-center gap-3 transition"
                >
                  <User className="w-4 h-4 text-subtle" />
                  <span>Profile</span>
                </Link>
              )}
            </nav>
          </div>

          <div className="p-3 border-t border-line">
            {user ? (
              <div className="space-y-2">
                <Link
                  href="/profile"
                  onClick={() => setDrawerOpen(false)}
                  className="block px-2 text-xs text-subtle hover:text-main truncate transition"
                >
                  {user.name || user.username || user.phone}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full min-h-10 px-3 py-2 rounded-btn text-xs font-medium bg-muted text-main border border-line hover:border-brand transition"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                href="/auth/login"
                onClick={() => setDrawerOpen(false)}
                className="w-full min-h-10 px-3 py-2 rounded-btn text-xs font-medium bg-brand text-white flex items-center justify-center transition"
              >
                Login
              </Link>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}

export function Navbar() {
  return (
    <Suspense fallback={null}>
      <NavbarInner />
    </Suspense>
  );
}
