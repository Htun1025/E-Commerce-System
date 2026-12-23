"use client";

export default function OfflinePage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-100 p-6">
      <div className="max-w-sm w-full rounded-2xl border border-slate-700 bg-slate-800 p-6 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/20 text-amber-300 text-xl font-bold">
          !
        </div>
        <h1 className="text-lg font-semibold">အင်တာနက်လိုင်း မရှိပါ</h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          ပစ္စည်းစာရင်းကြည့်ရန်နှင့် Order တင်ရန် Wi-Fi သို့မဟုတ် Mobile Data
          ကို ဖွင့်ပြီး ပြန်စမ်းပါ။
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-medium text-slate-950 hover:bg-emerald-400 transition"
        >
          ပြန်စမ်းမည် (Retry)
        </button>
      </div>
    </main>
  );
}
