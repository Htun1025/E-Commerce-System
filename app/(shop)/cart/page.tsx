"use client";

import { useCart } from "@/hooks/useCart";
import { CartDrawer } from "@/components/organisms/CartDrawer";
import { CheckoutFormView } from "@/components/organisms/CheckoutFormView";

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, subtotal } = useCart();

  return (
    <main className="max-w-5xl mx-auto px-4 py-2 grid grid-cols-1 lg:grid-cols-2 gap-8">
      <CartDrawer
        items={items}
        subtotal={subtotal}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeItem}
      />

      <CheckoutFormView
        items={items}
        subtotal={subtotal}
        onOrderSuccess={clearCart}
      />
    </main>
  );
}
