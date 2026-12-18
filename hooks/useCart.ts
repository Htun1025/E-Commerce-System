"use client";

import { useEffect, useState, useCallback, useMemo } from "react";

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string | null;
}

export interface AddCartInput {
  id?: string;
  productId?: string;
  name: string;
  price: number;
  image?: string | null;
}

const CART_STORAGE_KEY = "shwemart_cart_cache_v1";
const CART_SYNC_EVENT = "shwemart:cart-updated";

function normalizeItem(raw: unknown): CartItem | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const pid = String(obj.productId || obj.id || "").trim();
  if (!pid) return null;
  return {
    id: pid,
    productId: pid,
    name: String(obj.name || ""),
    price: Number(obj.price || 0),
    quantity: Math.max(1, Number(obj.quantity || 1)),
    image: (obj.image as string | null | undefined) ?? null,
  };
}

function readCachedCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeItem).filter((x): x is CartItem => x !== null);
  } catch {
    return [];
  }
}

function writeCachedCart(items: CartItem[], emit = true) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    if (emit) {
      window.dispatchEvent(new CustomEvent(CART_SYNC_EVENT, { detail: items }));
    }
  } catch {
    // Ignore storage write errors
  }
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setItems(readCachedCart());
    setHydrated(true);

    const handleSync = (event: Event) => {
      const customEvent = event as CustomEvent<CartItem[]>;
      const nextItems = Array.isArray(customEvent.detail)
        ? customEvent.detail
        : readCachedCart();

      queueMicrotask(() => {
        setItems(nextItems);
      });
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY) {
        queueMicrotask(() => {
          setItems(readCachedCart());
        });
      }
    };

    window.addEventListener(CART_SYNC_EVENT, handleSync);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener(CART_SYNC_EVENT, handleSync);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const commitCart = useCallback(
    (updater: (prev: CartItem[]) => CartItem[]) => {
      const base = items.length > 0 ? items : readCachedCart();
      const next = updater(base);
      setItems(next);
      writeCachedCart(next, true);
    },
    [items],
  );

  const addItem = useCallback(
    (input: AddCartInput, qty = 1) => {
      const pid = String(input.productId || input.id || "").trim();
      if (!pid) return;
      const safeQty = Math.max(1, Number(qty || 1));

      commitCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === pid || i.id === pid,
        );
        if (idx > -1) {
          const next = [...prev];
          next[idx] = {
            ...next[idx],
            quantity: next[idx].quantity + safeQty,
          };
          return next;
        }
        return [
          ...prev,
          {
            id: pid,
            productId: pid,
            name: input.name,
            price: Number(input.price || 0),
            quantity: safeQty,
            image: input.image ?? null,
          },
        ];
      });
    },
    [commitCart],
  );

  const removeItem = useCallback(
    (idOrProductId: string) => {
      commitCart((prev) =>
        prev.filter(
          (item) =>
            item.id !== idOrProductId && item.productId !== idOrProductId,
        ),
      );
    },
    [commitCart],
  );

  const updateQuantity = useCallback(
    (idOrProductId: string, quantity: number) => {
      commitCart((prev) => {
        if (quantity <= 0) {
          return prev.filter(
            (item) =>
              item.id !== idOrProductId && item.productId !== idOrProductId,
          );
        }
        return prev.map((item) =>
          item.id === idOrProductId || item.productId === idOrProductId
            ? { ...item, quantity }
            : item,
        );
      });
    },
    [commitCart],
  );

  const clearCart = useCallback(() => {
    commitCart(() => []);
  }, [commitCart]);

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + Number(item.price || 0) * item.quantity,
        0,
      ),
    [items],
  );

  const totalQuantity = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  return {
    items,
    hydrated,
    subtotal,
    totalQuantity,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
  };
}