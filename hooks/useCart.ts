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

function normalizeItem(raw: any): CartItem | null {
  if (!raw || typeof raw !== "object") return null;
  const pid = String(raw.productId || raw.id || "").trim();
  if (!pid) return null;
  return {
    id: pid,
    productId: pid,
    name: String(raw.name || ""),
    price: Number(raw.price || 0),
    quantity: Math.max(1, Number(raw.quantity || 1)),
    image: raw.image ?? null,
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

function writeCachedCart(items: CartItem[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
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
  }, []);

  useEffect(() => {
    if (hydrated) {
      writeCachedCart(items);
    }
  }, [items, hydrated]);

  const addItem = useCallback((input: AddCartInput, qty = 1) => {
    const pid = String(input.productId || input.id || "").trim();
    if (!pid) return;

    setItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === pid || i.id === pid);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: next[idx].quantity + qty,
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
          quantity: qty,
          image: input.image ?? null,
        },
      ];
    });
  }, []);

  const removeItem = useCallback((idOrProductId: string) => {
    setItems((prev) =>
      prev.filter(
        (item) => item.id !== idOrProductId && item.productId !== idOrProductId
      )
    );
  }, []);

  const updateQuantity = useCallback((idOrProductId: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter(
          (item) => item.id !== idOrProductId && item.productId !== idOrProductId
        );
      }
      return prev.map((item) =>
        item.id === idOrProductId || item.productId === idOrProductId
          ? { ...item, quantity }
          : item
      );
    });
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.price || 0) * item.quantity, 0),
    [items]
  );

  const totalQuantity = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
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