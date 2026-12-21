"use client";

import { formatMMK } from "@/lib/formatCurrency";
import { type OrderRecord, safeReadJson } from "@/types/‌adminTypes";

interface OrdersSectionProps {
  orders: OrderRecord[];
  onStatusUpdated: (orderId: string, status: string) => void;
  onNotify: (message: string, isError?: boolean) => void;
}

export function OrdersSection({
  orders,
  onStatusUpdated,
  onNotify,
}: OrdersSectionProps) {
  async function handleStatusChange(orderId: string, status: string) {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await safeReadJson(res);

      if (res.ok && json.success) {
        onStatusUpdated(orderId, status);
        onNotify(`Order status ကို ${status} သို့ ပြောင်းပြီးပါပြီ`, false);
      } else {
        onNotify(json.message || "Order status ပြောင်း၍ မရပါ", true);
      }
    } catch {
      onNotify("Order status ပြောင်းရာတွင် ချိတ်ဆက်မှု မအောင်မြင်ပါ", true);
    }
  }

  return (
    <section className="bg-surface text-main border border-line rounded-card p-6 space-y-3">
      <h2 className="text-lg font-bold text-main">Orders ({orders.length})</h2>
      <div className="divide-y divide-line">
        {orders.map((order) => (
          <div
            key={order.id}
            className="py-3 flex flex-wrap items-center justify-between gap-4 text-sm"
          >
            <div>
              <p className="font-semibold text-main">
                {order.orderCode} — {order.customerName} ({order.phone})
              </p>
              <p className="text-subtle">
                {order.township} · {formatMMK(order.totalAmount)}
              </p>
            </div>
            <select
              value={order.status}
              onChange={(e) => handleStatusChange(order.id, e.target.value)}
              className="bg-surface text-main border border-line rounded-btn px-2.5 py-1.5 text-sm focus:outline-none focus:border-brand"
            >
              <option value="PENDING">PENDING</option>
              <option value="CONFIRMED">CONFIRMED</option>
              <option value="DELIVERING">DELIVERING</option>
              <option value="DELIVERED">DELIVERED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>
        ))}
      </div>
    </section>
  );
}
