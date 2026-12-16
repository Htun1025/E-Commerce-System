"use client";

import { useEffect, useState } from "react";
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

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const { addItem } = useCart();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [addedNotice, setAddedNotice] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      try {
        const res = await fetch(`/api/products/${params.id}`);
        const json = await res.json();

        if (!res.ok || !json.success || !json.data) {
          setNotFound(true);
          return;
        }

        setProduct(json.data);
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    }

    if (params.id) {
      loadProduct();
    }
  }, [params.id]);

  if (loading) {
    return (
      <main className="page-container py-8">
        <div className="bg-surface border border-line rounded-card p-6 text-sm text-subtle">
          ပစ္စည်းအချက်အလက် ဖတ်နေပါသည်...
        </div>
      </main>
    );
  }

  if (notFound || !product) {
    return (
      <main className="page-container py-8 space-y-4">
        <div className="bg-surface border border-line rounded-card p-6 space-y-3">
          <p className="text-sm text-danger">ရှာဖွေနေသော ပစ္စည်းမရှိပါ။</p>
          <Link
            href="/"
            className="text-sm text-brand font-medium hover:underline"
          >
            Store သို့ ပြန်သွားရန်
          </Link>
        </div>
      </main>
    );
  }

  function handleAddToCart() {
    if (!product) return;
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
    });
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 2000);
  }

  return (
    <main className="page-container py-8 space-y-6">
      <Link
        href="/"
        className="inline-block text-sm text-subtle hover:text-main"
      >
        ← ပစ္စည်းစာရင်းသို့ ပြန်သွားရန်
      </Link>

      <div className="bg-surface text-main border border-line rounded-card p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-muted rounded-btn overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-80 object-cover"
          />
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
              {product.stock > 0 ? `${product.stock} ခု` : "ကုန်နေပါသည်"}
            </p>
            <p className="text-sm text-subtle leading-relaxed pt-2 border-t border-line">
              {product.description || "အသေးစိတ် ဖော်ပြချက် မရှိသေးပါ။"}
            </p>
          </div>

          <div className="space-y-2">
            <Button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="w-full"
            >
              {product.stock > 0
                ? "ခြင်းတောင်းထဲထည့်မည်"
                : "ပစ္စည်းကုန်နေပါသည်"}
            </Button>
            {addedNotice && (
              <p className="text-xs text-success font-medium">
                ခြင်းတောင်းထဲ ထည့်ပြီးပါပြီ။
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
