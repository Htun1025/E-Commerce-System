"use client";

import { useState } from "react";
import { formatMMK } from "@/lib/formatCurrency";
import { CATEGORY_PRESETS, normalizeCategoryInput } from "@/lib/categories";
import { type ProductRecord, safeReadJson } from "@/types/‌adminTypes";
import { ProductEditModal } from "./ProductEditModal";

interface ProductInventorySectionProps {
  products: ProductRecord[];
  existingCategories: string[];
  categoryOptions: string[];
  onUpdated: (product: ProductRecord) => void;
  onDeleted: (productId: string) => void;
  onNotify: (message: string, isError?: boolean) => void;
}

export function ProductInventorySection({
  products,
  existingCategories,
  categoryOptions,
  onUpdated,
  onDeleted,
  onNotify,
}: ProductInventorySectionProps) {
  const [selectedPresetFilter, setSelectedPresetFilter] = useState<
    string | null
  >(null);
  const [editingProduct, setEditingProduct] = useState<ProductRecord | null>(
    null,
  );

  const filteredProducts = selectedPresetFilter
    ? products.filter(
        (p) =>
          normalizeCategoryInput(
            p.category,
            existingCategories,
          ).toLowerCase() === selectedPresetFilter.toLowerCase(),
      )
    : products;

  async function handleDelete(productId: string, productName: string) {
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: "DELETE",
      });
      const json = await safeReadJson(res);

      if (res.ok && json.success) {
        onDeleted(productId);
        if (editingProduct?.id === productId) setEditingProduct(null);
        onNotify(`"${productName}" ပစ္စည်း ဖျက်ပြီးပါပြီ`, false);
      } else {
        onNotify(json.message || "ပစ္စည်းဖျက်မရပါ", true);
      }
    } catch {
      onNotify("ပစ္စည်းဖျက်ရာတွင် ချိတ်ဆက်မှု မအောင်မြင်ပါ", true);
    }
  }

  return (
    <section className="bg-surface text-main border border-line rounded-card p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-main">
          Products ({filteredProducts.length}
          {selectedPresetFilter ? ` · ${selectedPresetFilter}` : ""})
        </h2>
        {selectedPresetFilter && (
          <button
            type="button"
            onClick={() => setSelectedPresetFilter(null)}
            className="text-xs font-semibold text-brand hover:underline"
          >
            အကုန်ပြမည်
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-subtle mr-1">Presets:</span>
        <button
          type="button"
          onClick={() => setSelectedPresetFilter(null)}
          className={`px-2.5 py-1 rounded-btn text-xs font-medium border transition ${
            selectedPresetFilter === null
              ? "bg-brand text-white border-brand"
              : "bg-muted text-main border-line hover:border-brand"
          }`}
        >
          All
        </button>
        {CATEGORY_PRESETS.map((preset) => {
          const isActive =
            selectedPresetFilter?.toLowerCase() === preset.label.toLowerCase();

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                setSelectedPresetFilter((prev) =>
                  prev?.toLowerCase() === preset.label.toLowerCase()
                    ? null
                    : preset.label,
                )
              }
              className={`px-2.5 py-1 rounded-btn text-xs font-medium border transition ${
                isActive
                  ? "bg-brand text-white border-brand"
                  : "bg-muted text-main border-line hover:border-brand"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {filteredProducts.length === 0 ? (
        <p className="text-sm text-subtle">
          {selectedPresetFilter
            ? `${selectedPresetFilter} အောက်တွင် ထည့်ပြီးသား ပစ္စည်းမရှိသေးပါ။`
            : "ပစ္စည်းစာရင်း မရှိသေးပါ။"}
        </p>
      ) : (
        <div className="divide-y divide-line">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="py-3 flex flex-wrap items-center justify-between gap-4 text-sm"
            >
              <div className="flex items-center gap-3 min-w-0">
                {product.image && (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-11 h-11 rounded-btn object-cover border border-line shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <p className="font-semibold text-main truncate">
                    {product.name}
                  </p>
                  <p className="text-subtle text-xs">
                    {product.category} · {formatMMK(product.price)} · Stock:{" "}
                    {product.stock}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(product)}
                  className="px-3 py-1.5 rounded-btn text-xs font-semibold bg-muted text-main border border-line hover:border-brand transition"
                >
                  ပြင်မည်
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(product.id, product.name)}
                  className="px-3 py-1.5 rounded-btn text-xs font-semibold text-danger bg-muted border border-line hover:opacity-80 transition"
                >
                  ဖျက်မည်
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ProductEditModal
        product={editingProduct}
        existingCategories={existingCategories}
        categoryOptions={categoryOptions}
        onClose={() => setEditingProduct(null)}
        onUpdated={onUpdated}
        onNotify={onNotify}
      />
    </section>
  );
}
