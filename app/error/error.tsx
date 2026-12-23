"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Route error:", error);
  }, [error]);

  return (
    <main className="min-h-[60vh] flex items-center justify-center bg-slate-900 text-slate-100 p-6">
      <div className="max-w-md w-full rounded-2xl border border-slate-700 bg-slate-800 p-6 text-center space-y-4">
        <h2 className="text-lg font-semibold">တစ်ခုခု မှားယွင်းနေပါသည်</h2>
        <p className="text-sm text-slate-300">
          ကွန်ရက်ပြတ်တောက်မှု သို့မဟုတ် server နှောင့်နှေးမှု ဖြစ်နိုင်ပါသည်။
        </p>
        <div className="flex gap-2 justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-emerald-400"
          >
            ပြန်စမ်းမည်
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-xl border border-slate-600 px-4 py-2 text-sm text-slate-200 hover:bg-slate-700"
          >
            Page Reload
          </button>
        </div>
      </div>
    </main>
  );
}
