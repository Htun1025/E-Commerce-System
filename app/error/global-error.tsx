"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="my">
      <body className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-100 p-6">
        <div className="max-w-md w-full rounded-2xl border border-slate-700 bg-slate-800 p-6 text-center space-y-4">
          <h2 className="text-lg font-semibold">
            App ကို ပြန်လည်စတင်ရန် လိုအပ်ပါသည်
          </h2>
          <p className="text-sm text-slate-300">
            လိုင်းပြန်စစ်ပြီး အောက်ပါခလုတ်ကို နှိပ်ပါ။
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-emerald-400"
          >
            Retry
          </button>
        </div>
      </body>
    </html>
  );
}
