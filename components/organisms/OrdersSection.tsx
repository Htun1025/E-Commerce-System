"use client";

import { useState } from "react";
import { formatMMK } from "@/lib/formatCurrency";
import { type OrderRecord, safeReadJson } from "@/types/‌adminTypes";
import {
  OrderDetailView,
  type OrderDetailData,
} from "@/components/organisms/OrderDetailView";

interface OrdersSectionProps {
  orders: OrderRecord[];
  isAdmin?: boolean;
  onStatusUpdated: (orderId: string, status: string) => void;
  onNotify: (message: string, isError?: boolean) => void;
}

export function OrdersSection({
  orders,
  isAdmin = true,
  onStatusUpdated,
  onNotify,
}: OrdersSectionProps) {
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);

  if (!isAdmin) return null;

  async function handleStatusChange(orderId: string, status: string) {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await safeReadJson(res);

      if (res.ok && json.success) {
        onStatusUpdated(orderId, status);
        setSelectedOrder((prev) =>
          prev && prev.id === orderId ? { ...prev, status } : prev,
        );
        onNotify(`Order status ကို ${status} သို့ ပြောင်းပြီးပါပြီ`, false);
      } else {
        onNotify(json.message || "Order status ပြောင်း၍ မရပါ", true);
      }
    } catch {
      onNotify("Order status ပြောင်းရာတွင် ချိတ်ဆက်မှု မအောင်မြင်ပါ", true);
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section className="bg-surface text-main border border-line rounded-card p-6 space-y-3">
      <h2 className="text-lg font-bold text-main">Orders ({orders.length})</h2>

      <div className="divide-y divide-line">
        {orders.map((order) => {
          const isBusy = updatingId === order.id;

          return (
            <div
              key={order.id}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedOrder(order)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedOrder(order);
                }
              }}
              className="py-3 px-2 -mx-2 rounded-btn flex flex-wrap items-center justify-between gap-4 text-sm hover:bg-muted/40 transition cursor-pointer"
            >
              <div className="min-w-0">
                <p className="font-semibold text-main truncate">
                  {order.orderCode} — {order.customerName} ({order.phone})
                </p>
                <p className="text-subtle">
                  {order.township} · {formatMMK(order.totalAmount)}
                </p>
              </div>

              <div
                className="flex items-center gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                <select
                  value={order.status}
                  disabled={isBusy}
                  onChange={(e) => handleStatusChange(order.id, e.target.value)}
                  className="bg-surface text-main border border-line rounded-btn px-2.5 py-1.5 text-sm focus:outline-none focus:border-brand disabled:opacity-50"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="CONFIRMED">CONFIRMED</option>
                  <option value="DELIVERING">DELIVERING</option>
                  <option value="DELIVERED">DELIVERED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>
            </div>
          );
        })}
      </div>

      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="w-full max-w-2xl my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <OrderDetailView
              order={selectedOrder as unknown as OrderDetailData}
              onBack={() => setSelectedOrder(null)}
            />
          </div>
        </div>
      )}
    </section>
  );
}
