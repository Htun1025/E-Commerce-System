import { Suspense } from "react";
import { ProductDetailContent } from "@/components/organisms/ProductDetailContent";

export default function ProductDetailPage() {
  return (
    <main className="page-container py-8">
      <Suspense
        fallback={
          <div className="bg-surface border border-line rounded-card p-6 text-sm text-subtle">
            ပစ္စည်းအချက်အလက် ဖတ်နေပါသည်...
          </div>
        }
      >
        <ProductDetailContent />
      </Suspense>
    </main>
  );
}
