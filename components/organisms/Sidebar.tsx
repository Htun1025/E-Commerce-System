"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  PackageSearch,
  Store,
  ShoppingCart,
  Package,
  User,
  LogOut,
  ChevronUp,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

interface SessionUser {
  id: string;
  name: string;
  phone: string;
  role: string;
}

const BASE_NAV_ITEMS = [
  { href: "/products", label: "Products", icon: PackageSearch },
  { href: "/dashboard", label: "Store", icon: Store },
  { href: "/cart", label: "Cart", icon: ShoppingCart },
  { href: "/orders", label: "Orders", icon: Package },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);

  const isAdmin = String(user?.role || "").toUpperCase() === "ADMIN";
  const navItems = isAdmin
    ? [
        {
          href: "/admin-dashboard",
          label: "Admin-Dashboard",
          icon: LayoutDashboard,
        },
        ...BASE_NAV_ITEMS,
      ]
    : BASE_NAV_ITEMS;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setProfileMenuOpen(false);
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
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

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
      setMobileOpen(false);
      router.replace("/login");
      router.refresh();
      setLoggingOut(false);
    }
  }

  const renderLinks = (isMobileDrawer: boolean) => (
    <nav className="flex-1 min-h-0 px-2.5 py-4 space-y-1.5 overflow-y-auto">
      {navItems.map((item, idx) => {
        const Icon = item.icon;
        const active =
          mounted &&
          (pathname === item.href || pathname.startsWith(`${item.href}/`));

        return (
          <Link
            key={`${item.href}-${item.label}-${idx}`}
            href={item.href}
            onClick={() => {
              if (isMobileDrawer) setMobileOpen(false);
            }}
            className={`flex items-center gap-3 px-3 py-3 min-h-11 rounded-btn text-sm font-medium transition ${
              active
                ? "bg-brand text-white"
                : "text-main hover:bg-muted border border-transparent hover:border-line"
            } ${!isMobileDrawer && !expanded ? "justify-center px-0" : ""}`}
            title={!isMobileDrawer && !expanded ? item.label : undefined}
          >
            <Icon className="w-5 h-5 shrink-0" />
            {(isMobileDrawer || expanded) && (
              <span className="truncate">{item.label}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  const renderProfileFooter = (isMobileDrawer: boolean) => {
    const showLabel = isMobileDrawer || expanded;
    const isProfileActive =
      mounted && (pathname === "/profile" || pathname.startsWith("/profile/"));

    return (
      <div className="shrink-0 mt-auto border-t border-line p-2.5 space-y-2 bg-surface">
        {profileMenuOpen && (
          <div
            role="menu"
            className={`rounded-btn border border-line bg-muted/60 p-1.5 space-y-1 ${
              !showLabel ? "flex flex-col items-center" : ""
            }`}
          >
            <Link
              href="/profile"
              role="menuitem"
              onClick={() => {
                setProfileMenuOpen(false);
                if (isMobileDrawer) setMobileOpen(false);
              }}
              title="View Profile"
              className={`w-full flex items-center rounded-btn text-sm font-medium transition ${
                showLabel ? "justify-between px-3 py-2" : "justify-center py-2"
              } ${
                isProfileActive
                  ? "bg-brand text-white"
                  : "text-main hover:bg-surface"
              }`}
            >
              {showLabel ? (
                <>
                  <span>View</span>
                  <span className="text-xs opacity-70">→</span>
                </>
              ) : (
                <User className="w-4 h-4" />
              )}
            </Link>

            <button
              type="button"
              role="menuitem"
              disabled={loggingOut}
              onClick={handleLogout}
              title="Logout"
              className={`w-full flex items-center rounded-btn text-sm font-medium text-danger hover:bg-surface disabled:opacity-60 transition ${
                showLabel ? "justify-between px-3 py-2" : "justify-center py-2"
              }`}
            >
              {showLabel ? (
                <span>{loggingOut ? "Logging out..." : "Logout"}</span>
              ) : (
                <LogOut className="w-4 h-4" />
              )}
            </button>
          </div>
        )}

        <button
          type="button"
          aria-expanded={profileMenuOpen}
          onClick={() => {
            if (!isMobileDrawer && !expanded) {
              setExpanded(true);
              setProfileMenuOpen(true);
              return;
            }
            setProfileMenuOpen((prev) => !prev);
          }}
          title="Profile"
          className={`w-full flex items-center rounded-btn border border-line bg-muted/40 hover:bg-muted transition ${
            showLabel ? "justify-between px-3 py-2.5" : "justify-center py-2.5"
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <User className="w-5 h-5 text-main shrink-0" />
            {showLabel && (
              <div className="min-w-0 text-left">
                <p className="text-[11px] text-subtle truncate">
                  {user?.name || user?.phone || "Account"}
                </p>
                <p className="text-sm font-semibold text-main leading-tight">
                  Profile
                </p>
              </div>
            )}
          </div>

          {showLabel && (
            <ChevronUp
              className={`w-4 h-4 text-subtle shrink-0 transition-transform ${
                profileMenuOpen ? "rotate-180" : ""
              }`}
            />
          )}
        </button>
      </div>
    );
  };

  return (
    <>
      {/* Mobile Top Header Bar */}
      <header className="lg:hidden sticky top-0 z-30 w-full h-14 bg-surface border-b border-line px-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Menu ဖွင့်ရန်"
            className="w-10 h-10 rounded-btn bg-muted border border-line flex items-center justify-center text-main shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-base text-main truncate">
            SHWE MART
          </span>
        </div>

        <Link
          href="/cart"
          className="px-3 py-2 min-h-10 rounded-btn bg-brand text-white text-xs font-semibold flex items-center gap-1.5 shrink-0"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Cart</span>
        </Link>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <button
            type="button"
            aria-label="Menu ပိတ်ရန်"
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-[260px] max-w-[82vw] h-dvh max-h-dvh bg-surface text-main border-r border-line flex flex-col overflow-hidden">
            <div className="h-14 shrink-0 px-4 border-b border-line flex items-center justify-between">
              <span className="font-bold text-base text-main">SHWE MART</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Menu ပိတ်ရန်"
                className="w-9 h-9 rounded-btn bg-muted border border-line flex items-center justify-center text-main"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderLinks(true)}
            {renderProfileFooter(true)}
          </aside>
        </div>
      )}

      {/* Desktop Collapsible Icon-Rail Sidebar (72px / 260px) */}
      <aside
        className={`hidden lg:flex lg:sticky lg:top-0 lg:h-dvh lg:max-h-dvh flex-col shrink-0 bg-surface text-main border-r border-line overflow-hidden transition-all duration-200 ${
          expanded ? "w-[260px]" : "w-[72px]"
        }`}
      >
        <div
          className={`h-16 shrink-0 px-3 border-b border-line flex items-center ${
            expanded ? "justify-between" : "justify-center"
          }`}
        >
          {expanded && (
            <span className="font-bold text-base text-main truncate pl-1">
              SHWE MART
            </span>
          )}
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-label="Sidebar ချဲ့/ချုံ့ရန်"
            className="w-10 h-10 rounded-btn bg-muted border border-line flex items-center justify-center text-main hover:border-brand transition shrink-0"
          >
            {expanded ? (
              <PanelLeftClose className="w-4 h-4" />
            ) : (
              <PanelLeftOpen className="w-4 h-4" />
            )}
          </button>
        </div>

        {renderLinks(false)}
        {renderProfileFooter(false)}
      </aside>
    </>
  );
}
