"use client";

import { useEffect, useState } from "react";
import { formatMMK } from "@/lib/formatCurrency";
import {
  OrderDetailView,
  type OrderDetailData,
} from "@/components/organisms/OrderDetailView";

interface OrderHistorySectionProps {
  isAdmin?: boolean;
}

export function OrderHistorySection({
  isAdmin: isAdminProp,
}: OrderHistorySectionProps) {
  const [orders, setOrders] = useState<OrderDetailData[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<OrderDetailData | null>(
    null,
  );
  const [isAdmin, setIsAdmin] = useState(Boolean(isAdminProp));
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (typeof isAdminProp === "boolean") {
      setIsAdmin(isAdminProp);
    }
  }, [isAdminProp]);

  useEffect(() => {
    if (!selectedOrder) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelectedOrder(null);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedOrder]);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchOrdersAndRole() {
      try {
        const ordersPromise = fetch("/api/orders", {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });

        const authPromise =
          typeof isAdminProp === "boolean"
            ? Promise.resolve(null)
            : fetch("/api/auth/me", {
                credentials: "include",
                cache: "no-store",
                signal: controller.signal,
              });

        const [res, authRes] = await Promise.all([ordersPromise, authPromise]);
        const json = await res.json();

        if (!res.ok || !json.success) {
          setError(json.message || "အော်ဒါစာရင်း ယူမရပါ");
          return;
        }
        setOrders(Array.isArray(json.data) ? json.data : []);

        if (authRes && authRes.ok) {
          const authJson = await authRes.json();
          const role = authJson?.data?.role ?? authJson?.user?.role;
          setIsAdmin(String(role).toUpperCase() === "ADMIN");
        }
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

    fetchOrdersAndRole();
    return () => controller.abort();
  }, [isAdminProp]);

  async function handleSelectOrder(order: OrderDetailData) {
    setNotice(null);
    setSelectedOrder(order);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) return;
      const json = await res.json();
      if (json?.success && json?.data) {
        setSelectedOrder(json.data);
      }
    } catch {
      // Fallback to list order data if detail endpoint is unavailable
    }
  }

  async function confirmOrderById(orderId: string) {
    setNotice(null);
    setConfirmingId(orderId);

    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: "CONFIRMED" }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        setNotice(json.message || "Confirm လုပ်၍ မရပါ");
        return;
      }

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: "CONFIRMED" } : o)),
      );
      setSelectedOrder((prev) =>
        prev && prev.id === orderId ? { ...prev, status: "CONFIRMED" } : prev,
      );
      setNotice("Order ကို Confirm လုပ်ပြီးပါပြီ");
    } catch {
      setNotice("Confirm လုပ်ရာတွင် Network error ဖြစ်နေပါသည်");
    } finally {
      setConfirmingId(null);
    }
  }

  async function handleConfirmOrder(
    e: React.MouseEvent<HTMLButtonElement>,
    orderId: string,
  ) {
    e.stopPropagation();
    await confirmOrderById(orderId);
  }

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
    const canConfirm = isAdmin && selectedOrder.status === "PENDING";
    const isConfirming = confirmingId === selectedOrder.id;

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setSelectedOrder(null)}
            className="rounded-btn border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-main hover:border-brand transition"
          >
            ← ပြန်သွားမည်
          </button>

          {canConfirm && (
            <button
              type="button"
              disabled={isConfirming}
              onClick={() => confirmOrderById(selectedOrder.id)}
              className="rounded-btn bg-brand px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
            >
              {isConfirming ? "Confirming..." : "Confirm"}
            </button>
          )}
        </div>

        <OrderDetailView
          order={selectedOrder}
          onBack={() => setSelectedOrder(null)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-bold text-main">My Orders</h1>
        <p className="text-sm text-subtle mt-1">
          မှာယူထားသော အော်ဒါများနှင့် ပို့ဆောင်မှု အခြေအနေများ
        </p>
      </div>

      {notice && (
        <div className="bg-surface border border-line rounded-card px-4 py-2.5 text-sm font-medium text-main">
          {notice}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="bg-surface border border-line rounded-card p-6 text-sm text-subtle">
          မှာယူထားသော အော်ဒါမရှိသေးပါ။
        </div>
      ) : (
        orders.map((order) => {
          const itemsSubtotal =
            order.items?.reduce(
              (sum, item) => sum + item.price * item.quantity,
              0,
            ) ?? 0;
          const deliveryFee =
            order.deliveryFee ?? Math.max(order.totalAmount - itemsSubtotal, 0);
          const isConfirming = confirmingId === order.id;

          return (
            <div
              key={order.id}
              role="button"
              tabIndex={0}
              onClick={() => handleSelectOrder(order)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleSelectOrder(order);
                }
              }}
              className="w-full text-left block bg-surface text-main border border-line rounded-card p-5 sm:p-6 space-y-3 hover:border-brand transition cursor-pointer"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                <div>
                  <h2 className="font-bold text-main">{order.orderCode}</h2>
                  <p className="text-xs text-subtle">
                    {order.customerName} · {order.phone} · {order.township}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {isAdmin && order.status === "PENDING" && (
                    <button
                      type="button"
                      disabled={isConfirming}
                      onClick={(e) => handleConfirmOrder(e, order.id)}
                      className="px-3 py-1 rounded-btn text-xs font-semibold bg-brand text-white hover:opacity-90 disabled:opacity-50"
                    >
                      {isConfirming ? "Confirming..." : "Confirm"}
                    </button>
                  )}
                  <span className="px-3 py-1 rounded-btn text-xs font-semibold bg-muted text-brand border border-line">
                    {order.status}
                  </span>
                </div>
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
            </div>
          );
        })
      )}
    </div>
  );
}
