"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return navigator.onLine;
  });

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    setIsOnline(navigator.onLine);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return isOnline;
}

export function OfflineBanner() {
  const isOnline = useNetworkStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="w-full bg-amber-500/15 border-b border-amber-500/40 text-main px-4 py-2.5 flex items-center justify-center gap-2 text-xs sm:text-sm font-medium"
    >
      <WifiOff className="w-4 h-4 text-amber-600 shrink-0" />
      <span>
        အင်တာနက် / Server ချိတ်ဆက်မှု ပြတ်နေပါသည် — သိမ်းထားသော Cached Data
        ဖြင့် ဆက်ကြည့်နိုင်ပါသည်
      </span>
    </div>
  );
}
