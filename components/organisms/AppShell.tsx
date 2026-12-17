"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/organisms/Navbar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthRoute = pathname.startsWith("/auth");

  if (isAuthRoute) {
    return (
      <div className="min-h-screen w-full bg-slate-100 text-slate-800 flex items-center justify-center p-4 overflow-x-hidden">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex flex-col overflow-x-hidden">
      <Suspense fallback={null}>
        <Navbar />
      </Suspense>
      <div className="flex-1 min-w-0 w-full">{children}</div>
    </div>
  );
}
