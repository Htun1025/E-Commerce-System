"use client";

import Link from "next/link";
import { Button } from "@/components/atoms/Button";
import { formatMMK } from "@/lib/formatCurrency";

export interface ProductItem {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  image: string;
}

export function ProductCard({
  product,
  onAdd,
}: {
  product: ProductItem;
  onAdd: () => void;
}) {
  return (
    <div className="bg-surface text-main border border-line rounded-card overflow-hidden flex flex-col hover:border-brand/60 transition">
      <Link
        href={`/products/${product.id}`}
        className="bg-muted block overflow-hidden"
      >
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-50 object-cover hover:scale-[1.02] transition duration-300"
        />
      </Link>
      <div className="p-3 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-xs text-brand font-semibold">
            {product.category}
          </span>
          <h3 className="font-semibold text-main mt-1 line-clamp-1">
            {product.name}
          </h3>
          <p className="text-lg font-bold text-main mt-2">
            {formatMMK(product.price)}
          </p>
        </div>
        <Button
          onClick={onAdd}
          disabled={product.stock === 0}
          className="mt-4 w-full"
        >
          {product.stock > 0 ? "ခြင်းတောင်းထဲထည့်မည်" : "ပစ္စည်းကုန်နေပါသည်"}
        </Button>
      </div>
    </div>
  );
}
