import { Suspense } from "react";
import { db } from "@/lib/db";
import { ProductGridSection } from "@/components/organisms/ProductGridSection";

async function ProductsList() {
  const products = await db.product.findMany({
    orderBy: { createdAt: "desc" },
  });

  return <ProductGridSection products={products} />;
}

export default function HomePage() {
  return (
    <main className="max-w-7xl mx-auto px-4 py-4">
      <div className="mb-8">
        <h1 className="text-lg font-bold text-slate-900">
          SHWE MART Online Store
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          မြန်မာပြည်အနှံ့ အိမ်အရောက်ပို့ဆောင်ပေးနေပါပြီ
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-72 rounded-xl bg-slate-100 animate-pulse"
              />
            ))}
          </div>
        }
      >
        <ProductsList />
      </Suspense>
    </main>
  );
}
