"use client";

import { useEffect, useState } from "react";
import {
  OfflineBanner,
  useNetworkStatus,
} from "@/components/molecules/OfflineBanner";

const PRODUCTS_CACHE_KEY = "shwemart_products_cache_v1";

interface ProductItem {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  image?: string | null;
}

export function ProductGridSection({
  products = [],
}: {
  products?: ProductItem[];
}) {
  const isOnline = useNetworkStatus();
  const [displayProducts, setDisplayProducts] =
    useState<ProductItem[]>(products);
  const [usingCache, setUsingCache] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (products && products.length > 0) {
      setDisplayProducts(products);
      setUsingCache(false);
      try {
        window.localStorage.setItem(
          PRODUCTS_CACHE_KEY,
          JSON.stringify(products),
        );
      } catch {
        // Ignore storage write errors
      }
      return;
    }

    // Server products empty or offline fallback to local cache
    try {
      const cachedRaw = window.localStorage.getItem(PRODUCTS_CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (Array.isArray(cached) && cached.length > 0) {
          setDisplayProducts(cached);
          setUsingCache(true);
        }
      }
    } catch {
      // Ignore parse/storage errors
    }
  }, [products]);

  return (
    <section className="w-full space-y-4">
      <OfflineBanner />

      {(usingCache || !isOnline) && displayProducts.length > 0 && (
        <div className="bg-muted border border-line rounded-btn px-3.5 py-2 text-xs text-subtle flex items-center justify-between gap-2">
          <span>ဖုန်းထဲ သိမ်းဆည်းထားသော Product Cache မှ ပြသနေပါသည်</span>
          <span className="font-semibold text-main">
            {displayProducts.length} မျိုး
          </span>
        </div>
      )}

      {/* ဒီနေရာမှာ သင့်ရှိပြီးသား filter bar နဲ့ product cards grid ကို displayProducts နဲ့ render လုပ်ပါ */}
    </section>
  );
}
