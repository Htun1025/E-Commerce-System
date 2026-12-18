import { Suspense } from "react";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { ProductGridSection } from "@/components/organisms/ProductGridSection";

async function ProductsList() {
  await connection();

  const products = await db.product.findMany({
    orderBy: { createdAt: "desc" },
  });

  if (!products || products.length === 0) {
    return (
      <div className="rounded-xl border border-line bg-surface p-6 text-sm text-main">
        Database ထဲမှာ product data မရှိသေးပါ (0 items)။ Admin/seed ကနေ product
        ထည့်ပြီး ပြန်စစ်ကြည့်ပါ။
      </div>
    );
  }

  return <ProductGridSection products={products} />;
}

export default function StorePage() {
  return (
    <main className="max-w-full mx-auto px-7 py-2">
      <div className="mb-8">
        <h1 className="text-lg font-bold text-main">SHWE MART Online Store</h1>
        <p className="text-subtle text-sm mt-1">
          မြန်မာပြည်အနှံ့ အိမ်အရောက်ပို့ဆောင်ပေးနေပါပြီ
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-72 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        }
      >
        <ProductsList />
      </Suspense>
    </main>
  );
}
