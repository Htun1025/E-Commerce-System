"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  OfflineBanner,
  useNetworkStatus,
} from "@/components/molecules/OfflineBanner";
import { useCart } from "@/hooks/useCart";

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
  const { addItem } = useCart(); // hook နာမည်က addToCart ဖြစ်ရင် အဲဒါနဲ့ ညှိပါ
  const [displayProducts, setDisplayProducts] =
    useState<ProductItem[]>(products);
  const [usingCache, setUsingCache] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [addedId, setAddedId] = useState<string | null>(null);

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

  const categories = [
    "ALL",
    ...Array.from(
      new Set(displayProducts.map((p) => p.category).filter(Boolean)),
    ),
  ];

  const filteredProducts = displayProducts.filter((item) => {
    const matchesCategory =
      selectedCategory === "ALL" || item.category === selectedCategory;
    const matchesQuery =
      !search.trim() ||
      item.name.toLowerCase().includes(search.trim().toLowerCase()) ||
      item.category.toLowerCase().includes(search.trim().toLowerCase());
    return matchesCategory && matchesQuery;
  });

  function handleQuickAdd(
    e: React.MouseEvent<HTMLButtonElement>,
    product: ProductItem,
  ) {
    e.preventDefault();
    e.stopPropagation();

    if (product.stock <= 0) return;

    addItem({
      id: product.id,
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image ?? "",
    });

    setAddedId(product.id);
    window.setTimeout(() => {
      setAddedId((prev) => (prev === product.id ? null : prev));
    }, 1200);
  }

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

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Product ရှာရန်..."
          className="w-full sm:max-w-xs px-3.5 py-2 rounded-btn bg-surface text-main border border-line text-sm focus:outline-none focus:border-brand"
        />

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-btn text-xs font-medium border whitespace-nowrap transition ${
                  active
                    ? "bg-brand text-white border-brand"
                    : "bg-surface text-main border-line hover:bg-muted"
                }`}
              >
                {cat === "ALL" ? "အားလုံး" : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Cards Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface p-6 text-sm text-subtle">
          ပြသရန် Product မရှိသေးပါ။
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {filteredProducts.map((product) => {
            const isAdded = addedId === product.id;
            const outOfStock = product.stock <= 0;

            return (
              <div
                key={product.id}
                className="group min-w-0 rounded-xl border border-line bg-surface p-2.5 sm:p-3.5 flex flex-col justify-between gap-2.5 sm:gap-3 hover:border-brand transition"
              >
                <Link
                  href={`/products/${product.id}`}
                  className="space-y-2 sm:space-y-2.5 min-w-0 block"
                >
                  <div className="aspect-square w-full rounded-lg bg-muted overflow-hidden flex items-center justify-center">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition"
                      />
                    ) : (
                      <span className="text-xs text-subtle">No Image</span>
                    )}
                  </div>

                  <div className="space-y-1 min-w-0">
                    <p className="text-[11px] sm:text-xs text-subtle truncate">
                      {product.category}
                    </p>
                    <h2 className="text-xs sm:text-sm font-semibold text-main line-clamp-2 leading-snug">
                      {product.name}
                    </h2>
                  </div>
                </Link>

                <div className="space-y-2 pt-2 border-t border-line">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-xs sm:text-sm font-bold text-main">
                      {product.price.toLocaleString()} Ks
                    </span>
                    <span className="text-[11px] sm:text-xs text-subtle">
                      Stock: {product.stock}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={outOfStock}
                    onClick={(e) => handleQuickAdd(e, product)}
                    className={`w-full py-1.5 px-2.5 rounded-btn text-xs font-semibold border transition ${
                      outOfStock
                        ? "bg-muted text-subtle border-line cursor-not-allowed"
                        : isAdded
                          ? "bg-success text-white border-success"
                          : "bg-brand text-white border-brand hover:opacity-90"
                    }`}
                  >
                    {outOfStock
                      ? "ကုန်ပြီ"
                      : isAdded
                        ? "ထည့်ပြီးပါပြီ ✓"
                        : "Cart ထဲထည့်မည်"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
