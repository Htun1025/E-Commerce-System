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
  LogOut,
  ChevronUp,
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
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);
  const isAdmin = String(user?.role || "").toUpperCase() === "ADMIN";
  const hideCartInHeader =
    pathname === "/profile" || pathname.startsWith("/profile/");

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { credentials: "include" })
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
    setProfileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) {
      setProfileMenuOpen(false);
    }
  }, [drawerOpen]);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // Ignore network errors and clear client session state
    } finally {
      setUser(null);
      setProfileMenuOpen(false);
      setDrawerOpen(false);
      router.replace("/auth/login");
      router.refresh();
      setLoggingOut(false);
    }
  }

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-surface/95 backdrop-blur border-line">
        <div className="w-full px-4 sm:px-4 lg:px-8 h-11 flex items-center justify-between gap-3">
          {/* Left: Drawer Trigger + Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Menu ဖွင့်ရန်"
              className="min-h-8 min-w-9 rounded-btn bg-muted text-main border border-line hover:border-brand flex items-center justify-center transition shrink-0"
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

          {/* Right: Cart (hidden on /profile) */}
          {!hideCartInHeader && (
            <div className="flex items-center gap-2 shrink-0">
              <Link href="/cart" className="shrink-0">
                <Button variant="outline" className="min-h-9 whitespace-nowrap">
                  Cart ({totalQty})
                </Button>
              </Link>
            </div>
          )}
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
          className="fixed inset-0 bg-black/10"
        />

        <aside
          className={`fixed top-0 left-0 h-dvh max-h-dvh w-[180px] max-w-[82vw] bg-surface text-main border-r border-line flex flex-col justify-between overflow-hidden transition-transform duration-200 ease-out ${
            drawerOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex flex-col min-h-0 flex-1">
            <div className="h-14 shrink-0 px-4 border-line flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm text-main">
                <span className="w-2 h-2 rounded-full bg-brand" />
                <span>SHWE MART</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Menu ပိတ်ရန်"
                className="min-h-7 min-w-6 rounded-btn bg-muted text-main border-line hover:border-brand flex items-center justify-center transition"
              >
                <X className="w-6 h-4" />
              </button>
            </div>

            <nav className="p-3 flex-1 min-h-0 overflow-y-auto flex flex-col gap-1.5 text-sm">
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
            </nav>
          </div>

          <div className="shrink-0 p-3 bg-surface">
            {user ? (
              <div className="space-y-2">
                {profileMenuOpen && (
                  <div
                    role="menu"
                    className="rounded-btn border border-line bg-muted/60 p-1.5 space-y-1"
                  >
                    <Link
                      href="/profile"
                      role="menuitem"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        setDrawerOpen(false);
                      }}
                      className="flex items-center justify-between min-h-10 px-3 py-2 rounded-btn text-sm font-medium text-main hover:bg-surface transition"
                    >
                      <span>View</span>
                      <span className="text-xs text-subtle">→</span>
                    </Link>

                    <button
                      type="button"
                      role="menuitem"
                      disabled={loggingOut}
                      onClick={handleLogout}
                      className="w-full flex items-center justify-between min-h-10 px-3 py-2 rounded-btn text-sm font-medium text-danger hover:bg-surface disabled:opacity-60 transition"
                    >
                      <span className="flex items-center gap-2">
                        <LogOut className="w-4 h-4" />
                        <span>{loggingOut ? "Logging out..." : "Logout"}</span>
                      </span>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  aria-expanded={profileMenuOpen}
                  onClick={() => setProfileMenuOpen((prev) => !prev)}
                  className="w-full flex items-center justify-between gap-2 min-h-11 px-3 py-2 rounded-btn border border-line bg-muted/40 hover:bg-muted transition text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <User className="w-4 h-4 text-subtle shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[11px] text-subtle truncate">
                        {user.name || user.username || user.phone}
                      </p>
                      <p className="text-sm font-semibold text-main leading-tight">
                        Profile
                      </p>
                    </div>
                  </div>
                  <ChevronUp
                    className={`w-4 h-4 text-subtle shrink-0 transition-transform ${
                      profileMenuOpen ? "rotate-180" : ""
                    }`}
                  />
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
