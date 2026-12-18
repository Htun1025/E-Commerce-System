"use client";

import { formatMMK } from "@/lib/formatCurrency";
import type { CartItem } from "@/hooks/useCart";

interface CartDrawerProps {
  items: CartItem[];
  subtotal: number;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
}

export function CartDrawer({
  items,
  subtotal,
  onUpdateQuantity,
  onRemoveItem,
}: CartDrawerProps) {
  const deliveryFee = subtotal === 0 ? 0 : subtotal >= 100000 ? 0 : 3000;
  const total = subtotal + deliveryFee;

  return (
    <section className="bg-surface text-main border border-line rounded-card p-6 mt-2 space-y-2">
      <h1 className="text-xl font-bold text-main">Shopping Cart</h1>

      {items.length === 0 ? (
        <p className="text-subtle text-sm">
          ခြင်းတောင်းထဲတွင် ပစ္စည်းမရှိသေးပါ။
        </p>
      ) : (
        <div className="divide-y divide-line">
          {items.map((item) => (
            <div
              key={item.productId}
              className="py-2 flex items-center justify-between gap-4"
            >
              <div>
                <p className="font-medium text-main">{item.name}</p>
                <p className="text-sm text-subtle">{formatMMK(item.price)}</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateQuantity(item.productId, item.quantity - 1)
                  }
                  className="w-7 h-7 rounded-btn bg-muted text-main border border-line text-sm hover:border-brand transition"
                >
                  -
                </button>
                <span className="text-sm text-main w-6 text-center">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateQuantity(item.productId, item.quantity + 1)
                  }
                  className="w-7 h-7 rounded-btn bg-muted text-main border border-line text-sm hover:border-brand transition"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveItem(item.productId)}
                  className="text-xs text-danger ml-2 hover:opacity-80 transition"
                >
                  ဖယ်ရန်
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="border-t border-line pt-4 space-y-1 text-sm">
        <div className="flex justify-between text-subtle">
          <span>ပစ္စည်းတန်ဖိုး</span>
          <span>{formatMMK(subtotal)}</span>
        </div>
        <div className="flex justify-between text-subtle">
          <span>ပို့ဆောင်ခ (၁ သိန်းအထက် Free)</span>
          <span>{formatMMK(deliveryFee)}</span>
        </div>
        <div className="flex justify-between font-bold text-main text-base pt-2">
          <span>စုစုပေါင်း</span>
          <span>{formatMMK(total)}</span>
        </div>
      </div>
    </section>
  );
}
