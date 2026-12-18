"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { formatMMK } from "@/lib/formatCurrency";
import { useCart } from "@/hooks/useCart";
import { Button } from "@/components/atoms/Button";

interface ProductDetail {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  image: string;
}

export function ProductDetailContent() {
  const params = useParams<{ id: string }>();
  const { addItem } = useCart();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [addedNotice, setAddedNotice] = useState(false);
  const [imgError, setImgError] = useState(false);

  const noticeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (noticeTimeoutRef.current) {
        clearTimeout(noticeTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const id = params?.id;
    if (!id) {
      setLoading(false);
      setNotFound(true);
      return;
    }

    const controller = new AbortController();

    async function loadProduct() {
      setLoading(true);
      setNotFound(false);
      setImgError(false);

      try {
        const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
          signal: controller.signal,
        });
        const json = await res.json();

        if (!res.ok || !json.success || !json.data) {
          setNotFound(true);
          setProduct(null);
          return;
        }

        setProduct(json.data);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setNotFound(true);
          setProduct(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadProduct();

    return () => controller.abort();
  }, [params?.id]);

  if (loading) {
    return (
      <div className="bg-surface border border-line rounded-card p-6 text-sm text-subtle">
        ပစ္စည်းအချက်အလက် ဖတ်နေပါသည်...
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="space-y-4">
        <div className="bg-surface border border-line rounded-card p-6 space-y-3">
          <p className="text-sm text-danger">ရှာဖွေနေသော ပစ္စည်းမရှိပါ။</p>
          <Link
            href="/store"
            className="text-sm text-brand font-medium hover:underline"
          >
            Store သို့ ပြန်သွားရန်
          </Link>
        </div>
      </div>
    );
  }

  const isOutOfStock = product.stock <= 0;

  function handleAddToCart() {
    if (!product || isOutOfStock) return;

    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
    });

    setAddedNotice(true);
    if (noticeTimeoutRef.current) {
      clearTimeout(noticeTimeoutRef.current);
    }
    noticeTimeoutRef.current = setTimeout(() => {
      setAddedNotice(false);
    }, 2000);
  }

  return (
    <div className="space-y-4">
      <Link
        href="/store"
        className="inline-block text-sm text-subtle hover:text-main"
      >
        ← ပစ္စည်းစာရင်းသို့ ပြန်သွားရန်
      </Link>

      <div className="bg-surface text-main border border-line rounded-card p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-muted rounded-btn overflow-hidden flex items-center justify-center h-80">
          {product.image && !imgError ? (
            <img
              src={product.image}
              alt={product.name}
              onError={() => setImgError(true)}
              className="w-full h-80 object-cover"
            />
          ) : (
            <span className="text-xs text-subtle">ပုံမရှိပါ</span>
          )}
        </div>

        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <span className="inline-block text-xs font-semibold text-brand bg-muted px-2.5 py-1 rounded-btn border border-line">
              {product.category}
            </span>
            <h1 className="text-2xl font-bold text-main">{product.name}</h1>
            <p className="text-xl font-bold text-main">
              {formatMMK(product.price)}
            </p>
            <p className="text-xs text-subtle">
              လက်ကျန် (Stock):{" "}
              {!isOutOfStock ? `${product.stock} ခု` : "ကုန်နေပါသည်"}
            </p>
            <p className="text-sm text-subtle leading-relaxed pt-2 border-t border-line">
              {product.description || "အသေးစိတ် ဖော်ပြချက် မရှိသေးပါ။"}
            </p>
          </div>

          <div className="space-y-2">
            <Button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className="w-full"
            >
              {!isOutOfStock ? "ခြင်းတောင်းထဲထည့်မည်" : "ပစ္စည်းကုန်နေပါသည်"}
            </Button>
            {addedNotice && (
              <div className="flex items-center justify-between gap-2 text-xs text-success font-medium">
                <span>ခြင်းတောင်းထဲ ထည့်ပြီးပါပြီ။</span>
                <Link
                  href="/cart"
                  className="text-brand underline hover:opacity-80"
                >
                  ခြင်းတောင်းကြည့်မည် →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
