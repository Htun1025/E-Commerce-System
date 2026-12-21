"use client";

import { useCallback, useEffect, useState } from "react";
import { CATEGORY_PRESETS } from "@/lib/categories";
import { AddProductForm } from "./AddProductForm";
import { OrdersSection } from "./OrdersSection";
import { ProductInventorySection } from "./ProductInventorySection";
import {
  type OrderRecord,
  type ProductRecord,
  safeReadJson,
} from "@/types/‌adminTypes";

export function AdminDashboardContent() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  function notify(message: string, error = false) {
    setIsError(error);
    setNotice(message);
  }

  const loadOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/orders?scope=admin", { cache: "no-store" });
      const json = await safeReadJson(res);
      if (res.ok && json.success && Array.isArray(json.data)) {
        setOrders(json.data);
      } else {
        notify(json.message || "Orders ယူ၍ မရပါ", true);
      }
    } catch {
      notify("Orders ချိတ်ဆက်မှု မအောင်မြင်ပါ", true);
    }
  }, []);

  const loadProducts = useCallback(async () => {
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      const json = await safeReadJson(res);
      if (res.ok && json.success && Array.isArray(json.data)) {
        setProducts(json.data);
      } else {
        notify(json.message || "Products ယူ၍ မရပါ", true);
      }
    } catch {
      notify("Products ချိတ်ဆက်မှု မအောင်မြင်ပါ", true);
    }
  }, []);

  useEffect(() => {
    loadOrders();
    loadProducts();
  }, [loadOrders, loadProducts]);

  const existingCategories = products
    .map((p) => p.category?.trim())
    .filter(Boolean);

  const categoryOptions = Array.from(
    new Set([...CATEGORY_PRESETS.map((c) => c.label), ...existingCategories]),
  );

  return (
    <div className="space-y-8">
      <AddProductForm
        existingCategories={existingCategories}
        categoryOptions={categoryOptions}
        onCreated={(product) => setProducts((prev) => [product, ...prev])}
        onNotify={notify}
      />

      {notice && (
        <p
          className={`text-sm font-medium ${
            isError ? "text-danger" : "text-success"
          }`}
        >
          {notice}
        </p>
      )}

      <ProductInventorySection
        products={products}
        existingCategories={existingCategories}
        categoryOptions={categoryOptions}
        onUpdated={(updated) =>
          setProducts((prev) =>
            prev.map((p) => (p.id === updated.id ? updated : p)),
          )
        }
        onDeleted={(productId) =>
          setProducts((prev) => prev.filter((p) => p.id !== productId))
        }
        onNotify={notify}
      />

      <OrdersSection
        orders={orders}
        onStatusUpdated={(orderId, status) =>
          setOrders((prev) =>
            prev.map((o) => (o.id === orderId ? { ...o, status } : o)),
          )
        }
        onNotify={notify}
      />
    </div>
  );
}
