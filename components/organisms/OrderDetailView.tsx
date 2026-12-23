"use client";

import { formatMMK } from "@/lib/formatCurrency";
import { OrderInfoTile } from "@/components/atoms/OrderInfoTile";

export interface OrderItemDetail {
  id: string;
  quantity: number;
  price: number;
  product?: {
    name: string;
  };
}

export interface OrderDetailData {
  id: string;
  orderCode: string;
  customerName: string;
  phone: string;
  township: string;
  address?: string | null;
  paymentMethod: string;
  transactionId?: string | null;
  deliveryFee?: number;
  totalAmount: number;
  status: string;
  createdAt: string;
  items?: OrderItemDetail[];
}

interface OrderDetailViewProps {
  order: OrderDetailData;
  onBack: () => void;
  canConfirm?: boolean;
  isConfirming?: boolean;
  onConfirm?: (orderId: string) => void;
}

export function OrderDetailView({
  order,
  canConfirm = false,
  isConfirming = false,
  onConfirm,
}: OrderDetailViewProps) {
  const itemsSubtotal =
    order.items?.reduce((sum, item) => sum + item.price * item.quantity, 0) ??
    0;
  const deliveryFee =
    order.deliveryFee ?? Math.max(order.totalAmount - itemsSubtotal, 0);

  return (
    <section className="bg-surface text-main border border-line rounded-card p-3 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <div>
          <h2 className="text-base font-bold text-main">အော်ဒါအသေးစိတ်</h2>
          <p className="text-xs text-subtle">
            {order.orderCode} ·{" "}
            {new Date(order.createdAt).toLocaleString("en-GB")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {canConfirm && onConfirm && (
            <button
              type="button"
              disabled={isConfirming}
              onClick={() => onConfirm(order.id)}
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

      {/* Atoms ဖြင့် ဖွဲ့စည်းထားသော Checkout User Info */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wide text-subtle">
          Checkout အချက်အလက်
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <OrderInfoTile label="အမည်" value={order.customerName} />
          <OrderInfoTile label="ဖုန်းနံပါတ်" value={order.phone} />
          <OrderInfoTile label="မြို့နယ်" value={order.township} />
          <OrderInfoTile label="ငွေပေးချေမှု" value={order.paymentMethod} />
          <OrderInfoTile
            label="အသေးစိတ် လိပ်စာ"
            value={order.address || "လိပ်စာ မှတ်တမ်းမရှိပါ"}
            spanTwo
          />
          {order.transactionId && (
            <OrderInfoTile
              label="Transaction ID"
              value={order.transactionId}
              mono
              spanTwo
            />
          )}
        </div>
      </div>

      {/* Ordered Items */}
      {order.items && order.items.length > 0 && (
        <div className="rounded-xl border border-line bg-muted/20 p-4 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wide text-subtle">
            မှာယူခဲ့သော ပစ္စည်းများ
          </h3>
          <div className="divide-y divide-line text-sm">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="py-2 flex items-center justify-between gap-3"
              >
                <span className="text-subtle">
                  {item.product?.name || "Product"} × {item.quantity}
                </span>
                <span className="font-medium text-main">
                  {formatMMK(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Breakdown: Subtotal, Delivery Fee, Total */}
      <div className="rounded-xl border border-line bg-muted/20 p-4 space-y-1.5 text-sm">
        <div className="flex items-center justify-between text-subtle">
          <span>ပစ္စည်းတန်ဖိုး</span>
          <span className="text-main font-medium">
            {formatMMK(itemsSubtotal)}
          </span>
        </div>
        <div className="flex items-center justify-between text-subtle">
          <span>ပို့ဆောင်ခ</span>
          <span className="text-main font-medium">
            {deliveryFee === 0 ? "Free" : formatMMK(deliveryFee)}
          </span>
        </div>
        <div className="pt-2 border-t border-line flex items-center justify-between font-bold text-main">
          <span>စုစုပေါင်း</span>
          <span>{formatMMK(order.totalAmount)}</span>
        </div>
      </div>
    </section>
  );
}
