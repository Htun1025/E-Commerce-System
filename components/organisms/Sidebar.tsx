"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  PackageSearch,
  Store,
  ShoppingCart,
  Package,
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
  const [mounted, setMounted] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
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
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const renderLinks = (isMobileDrawer: boolean) => (
    <nav className="flex-1 px-2.5 py-4 space-y-1.5 overflow-y-auto">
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
          <aside className="relative z-10 w-[260px] max-w-[82vw] h-full bg-surface text-main border-r border-line flex flex-col">
            <div className="h-14 px-4 border-b border-line flex items-center justify-between">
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
          </aside>
        </div>
      )}

      {/* Desktop Collapsible Icon-Rail Sidebar (72px / 260px) */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-surface text-main border-r border-line min-h-screen transition-all duration-200 ${
          expanded ? "w-[260px]" : "w-[72px]"
        }`}
      >
        <div
          className={`h-16 px-3 border-b border-line flex items-center ${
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
      </aside>
    </>
  );
}
