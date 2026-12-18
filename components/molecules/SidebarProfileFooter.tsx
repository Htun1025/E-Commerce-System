"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface SidebarProfileFooterProps {
  userName?: string | null;
  userEmail?: string | null;
  profileHref?: string;
  loginHref?: string;
  logoutEndpoint?: string;
  onCloseDrawer?: () => void;
  onLoggedOut?: () => void;
}

export function SidebarProfileFooter({
  userName = "Customer One",
  userEmail,
  profileHref = "/profile",
  loginHref = "/login",
  logoutEndpoint = "/api/auth/logout",
  onCloseDrawer,
  onLoggedOut,
}: SidebarProfileFooterProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);

    try {
      await fetch(logoutEndpoint, {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // Network error ဖြစ်လည်း client side redirect ဆက်လုပ်မည်
    } finally {
      setOpen(false);
      onCloseDrawer?.();
      onLoggedOut?.();
      router.replace(loginHref);
      router.refresh();
      setLoggingOut(false);
    }
  }

  return (
    <div className="mt-auto border-t border-line bg-surface p-3 space-y-2">
      {open && (
        <div
          role="menu"
          className="rounded-lg border border-line bg-muted/60 p-1.5 space-y-1"
        >
          <Link
            href={profileHref}
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onCloseDrawer?.();
            }}
            className="flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium text-main hover:bg-surface transition"
          >
            <span>View</span>
            <span className="text-xs text-subtle">→</span>
          </Link>

          <button
            type="button"
            role="menuitem"
            disabled={loggingOut}
            onClick={handleLogout}
            className="w-full flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium text-danger hover:bg-surface disabled:opacity-60 transition text-left"
          >
            <span>{loggingOut ? "Logging out..." : "Logout"}</span>
          </button>
        </div>
      )}

      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-2 rounded-lg border border-line bg-muted/40 px-3 py-2.5 text-left hover:bg-muted transition"
      >
        <div className="min-w-0">
          <p className="text-xs text-subtle truncate">
            {userEmail || userName || "Account"}
          </p>
          <p className="text-sm font-semibold text-main">Profile</p>
        </div>

        <span
          className={`text-xs text-subtle transition-transform ${
            open ? "rotate-180" : ""
          }`}
        >
          ▲
        </span>
      </button>
    </div>
  );
}
