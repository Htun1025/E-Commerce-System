"use client";

import { useEffect, useState } from "react";
import { formatMMK } from "@/lib/formatCurrency";
import {
  OrderDetailView,
  type OrderDetailData,
} from "@/components/organisms/OrderDetailView";

export function OrderHistorySection() {
  const [orders, setOrders] = useState<OrderDetailData[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<OrderDetailData | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchOrders() {
      try {
        const res = await fetch("/api/orders", {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        const json = await res.json();
        if (!res.ok || !json.success) {
          setError(json.message || "အော်ဒါစာရင်း ယူမရပါ");
          return;
        }
        setOrders(Array.isArray(json.data) ? json.data : []);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Network error ဖြစ်နေပါသည်");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchOrders();
    return () => controller.abort();
  }, []);

  if (loading) {
    return (
      <div className="bg-surface border border-line rounded-card p-6 text-sm text-subtle">
        အော်ဒါစာရင်း ဖတ်နေပါသည်...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-surface border border-line rounded-card p-6 text-sm text-danger">
        {error}
      </div>
    );
  }

  if (selectedOrder) {
    return (
      <OrderDetailView
        order={selectedOrder}
        onBack={() => setSelectedOrder(null)}
      />
    );
  }

  if (orders.length === 0) {
    return (
      <div className="bg-surface border border-line rounded-card p-6 text-sm text-subtle">
        မှာယူထားသော အော်ဒါမရှိသေးပါ။
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => {
        const itemsSubtotal =
          order.items?.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0,
          ) ?? 0;
        const deliveryFee =
          order.deliveryFee ?? Math.max(order.totalAmount - itemsSubtotal, 0);

        return (
          <button
            key={order.id}
            type="button"
            onClick={() => setSelectedOrder(order)}
            className="w-full text-left block bg-surface text-main border border-line rounded-card p-5 sm:p-6 space-y-3 hover:border-brand transition"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="font-bold text-main">{order.orderCode}</h2>
                <p className="text-xs text-subtle">
                  {order.customerName} · {order.phone} · {order.township}
                </p>
              </div>
              <span className="px-3 py-1 rounded-btn text-xs font-semibold bg-muted text-brand border border-line">
                {order.status}
              </span>
            </div>

            {order.items && order.items.length > 0 && (
              <div className="space-y-1 text-sm">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between text-subtle"
                  >
                    <span>
                      {item.product?.name || "Product"} × {item.quantity}
                    </span>
                    <span className="text-main">
                      {formatMMK(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 border-t border-line space-y-1 text-xs">
              <div className="flex items-center justify-between text-subtle">
                <span>
                  Payment: {order.paymentMethod} · ပို့ဆောင်ခ:{" "}
                  {deliveryFee === 0 ? "Free" : formatMMK(deliveryFee)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-subtle">စုစုပေါင်း</span>
                <span className="font-bold text-main">
                  {formatMMK(order.totalAmount)}
                </span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
