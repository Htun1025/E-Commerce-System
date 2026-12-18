"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/hooks/useCart";
import { CartDrawer } from "@/components/organisms/CartDrawer";
import { CheckoutFormView } from "@/components/organisms/CheckoutFormView";

type CheckoutStep = "cart" | "checkout";

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, subtotal } = useCart();
  const [step, setStep] = useState<CheckoutStep>("cart");

  const hasItems = items.length > 0;

  useEffect(() => {
    if (!hasItems && step === "checkout") {
      setStep("cart");
    }
  }, [hasItems, step]);

  const handleOrderSuccess = () => {
    setStep("cart");
    clearCart();
  };

  if (!hasItems) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <CartDrawer
          items={items}
          subtotal={subtotal}
          onUpdateQuantity={updateQuantity}
          onRemoveItem={removeItem}
        />
        <Link
          href="/store"
          className="inline-flex items-center rounded-btn border border-line bg-surface px-4 py-2 text-xs font-medium text-main hover:bg-muted transition"
        >
          ပစ္စည်းများ ဆက်ကြည့်ရန်
        </Link>
      </main>
    );
  }

  if (step === "checkout") {
    return (
      <main className="max-w-3xl mx-auto px-4 py-3 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setStep("cart")}
            className="inline-flex items-center rounded-btn border border-line bg-surface px-3.5 py-2 text-xs font-medium text-main hover:bg-muted transition"
          >
            ← Cart သို့ ပြန်ပြင်မည်
          </button>
          <span className="text-xs text-subtle">
            စုစုပေါင်း {items.length} မျိုး
          </span>
        </div>

        <CheckoutFormView
          items={items}
          subtotal={subtotal}
          onOrderSuccess={handleOrderSuccess}
        />
      </main>
    );
  }

  return (
    <main className="max-w-2xl mx-auto px-4 py-4 space-y-4">
      <CartDrawer
        items={items}
        subtotal={subtotal}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeItem}
      />

      <button
        type="button"
        onClick={() => setStep("checkout")}
        className="w-full rounded-btn bg-brand px-4 py-3 text-sm font-semibold text-white hover:opacity-95 transition"
      >
        ဆက်သွားမည်
      </button>
    </main>
  );
}
