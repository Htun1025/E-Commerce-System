"use client";

import { useEffect, useState } from "react";

export function NetworkGuard() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const syncStatus = () => setOffline(!navigator.onLine);
    syncStatus();

    window.addEventListener("online", syncStatus);
    window.addEventListener("offline", syncStatus);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    return () => {
      window.removeEventListener("online", syncStatus);
      window.removeEventListener("offline", syncStatus);
    };
  }, []);

  if (!offline) return null;

  return (
    <div className="fixed top-0 inset-x-0 z-50 bg-amber-500 text-slate-950 px-4 py-2.5 text-center text-sm font-medium flex items-center justify-center gap-3 shadow">
      <span>အင်တာနက်လိုင်း မရှိပါ — လိုင်းချိတ်ပြီးမှ ဆက်လက်လုပ်ဆောင်ပါ။</span>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="rounded bg-slate-950 text-amber-200 px-2.5 py-1 text-xs"
      >
        Retry
      </button>
    </div>
  );
}
