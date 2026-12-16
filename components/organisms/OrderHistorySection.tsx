"use client";

import { useEffect, useState } from "react";
import { formatMMK } from "@/lib/formatCurrency";

interface OrderItemRecord {
  id: string;
  quantity: number;
  price: number;
  product?: {
    name: string;
  };
}

interface OrderRecord {
  id: string;
  orderCode: string;
  customerName: string;
  phone: string;
  township: string;
  paymentMethod: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  items?: OrderItemRecord[];
}

export function OrderHistorySection() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await fetch("/api/orders");
        const json = await res.json();
        if (!res.ok || !json.success) {
          setError(json.message || "အော်ဒါစာရင်း ယူမရပါ");
          return;
        }
        setOrders(json.data);
      } catch {
        setError("Network error ဖြစ်နေပါသည်");
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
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

  if (orders.length === 0) {
    return (
      <div className="bg-surface border border-line rounded-card p-6 text-sm text-subtle">
        မှာယူထားသော အော်ဒါမရှိသေးပါ။
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <article
          key={order.id}
          className="bg-surface text-main border border-line rounded-card p-6 space-y-3"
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

          <div className="flex items-center justify-between pt-2 border-t border-line text-sm">
            <span className="text-subtle">Payment: {order.paymentMethod}</span>
            <span className="font-bold text-main">
              {formatMMK(order.totalAmount)}
            </span>
          </div>
        </article>
      ))}
    </div>
  );
}
