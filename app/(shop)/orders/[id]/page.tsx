"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  OrderDetailView,
  type OrderDetailData,
} from "@/components/organisms/OrderDetailView";

function normalizeOrderDetail(raw: unknown): OrderDetailData | null {
  if (!raw || typeof raw !== "object") return null;
  const root = raw as Record<string, unknown>;
  const obj =
    root.data && typeof root.data === "object"
      ? (root.data as Record<string, unknown>)
      : root.order && typeof root.order === "object"
        ? (root.order as Record<string, unknown>)
        : root;

  const id = String(obj.id ?? "");
  if (!id) return null;

  const rawItems = Array.isArray(obj.items) ? obj.items : [];
  const items = rawItems.map((entry, idx) => {
    const it = (entry || {}) as Record<string, unknown>;
    const productObj =
      it.product && typeof it.product === "object"
        ? (it.product as Record<string, unknown>)
        : null;

    return {
      id: String(it.id ?? idx),
      quantity: Number(it.quantity ?? 1),
      price: Number(it.price ?? it.unitPrice ?? productObj?.price ?? 0),
      product: {
        name: String(
          productObj?.name ?? it.productName ?? it.name ?? "Product",
        ),
      },
    };
  });

  return {
    id,
    orderCode: String(obj.orderCode ?? `ORD-${id.slice(-6).toUpperCase()}`),
    customerName: String(obj.customerName ?? obj.name ?? "-"),
    phone: String(obj.phone ?? "-"),
    township: String(obj.township ?? "-"),
    address: obj.address
      ? String(obj.address)
      : obj.shippingAddress
        ? String(obj.shippingAddress)
        : null,
    paymentMethod: String(obj.paymentMethod ?? "-"),
    transactionId: obj.transactionId ? String(obj.transactionId) : null,
    deliveryFee:
      typeof obj.deliveryFee === "number" ? obj.deliveryFee : undefined,
    totalAmount: Number(obj.totalAmount ?? obj.total ?? 0),
    status: String(obj.status ?? "PENDING"),
    createdAt: String(obj.createdAt ?? new Date().toISOString()),
    items,
  };
}

export default function OrderDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const orderId = params?.id;

  const [order, setOrder] = useState<OrderDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) return;

    const controller = new AbortController();
    async function loadOrder() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/orders/${orderId}`, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) {
          setError("Order အချက်အလက်ကို ရှာမတွေ့ပါ။");
          return;
        }
        const json = await res.json();
        const parsed = normalizeOrderDetail(json);
        if (!parsed) {
          setError("Order data ပုံစံ မမှန်ပါ။");
          return;
        }
        setOrder(parsed);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Network error ဖြစ်နေပါသည်။");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadOrder();
    return () => controller.abort();
  }, [orderId]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-sm text-subtle">
        Order အချက်အလက် ရယူနေပါသည်...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-3">
        <p className="text-sm font-medium text-danger">
          {error || "Order မတွေ့ပါ။"}
        </p>
        <Link
          href="/profile"
          className="text-sm font-medium text-brand hover:underline"
        >
          ← Profile သို့ ပြန်သွားရန်
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <OrderDetailView
        order={order}
        onBack={() => {
          if (window.history.length > 1) {
            router.back();
          } else {
            router.push("/profile");
          }
        }}
      />
    </div>
  );
}
