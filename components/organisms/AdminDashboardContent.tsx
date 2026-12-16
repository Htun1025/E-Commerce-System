"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { formatMMK } from "@/lib/formatCurrency";
import { Button } from "@/components/atoms/Button";

interface OrderRecord {
  id: string;
  orderCode: string;
  customerName: string;
  phone: string;
  township: string;
  totalAmount: number;
  status: string;
}

interface ProductRecord {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  image: string;
}

interface AddProductFormValues {
  name: string;
  price: string;
  stock: string;
  category: string;
  image: string;
}

export function AdminDashboardContent() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [products, setProducts] = useState<ProductRecord[]>([]);

  // Inline product edit states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState("");
  const [editStock, setEditStock] = useState("");

  const [notice, setNotice] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const {
    register,
    handleSubmit,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<AddProductFormValues>({
    defaultValues: {
      name: "",
      price: "",
      stock: "10",
      category: "Electronics",
      image:
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",
    },
  });

  async function loadOrders() {
    const res = await fetch("/api/orders");
    const json = await res.json();
    if (json.success) setOrders(json.data);
  }

  async function loadProducts() {
    const res = await fetch("/api/products");
    const json = await res.json();
    if (json.success) setProducts(json.data);
  }

  useEffect(() => {
    loadOrders();
    loadProducts();
  }, []);

  async function onAddProduct(values: AddProductFormValues) {
    setNotice(null);
    setIsError(false);

    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const json = await res.json();

    if (res.ok && json.success) {
      resetField("name");
      resetField("price");
      setProducts((prev) => [json.data, ...prev]);
      setNotice(`"${json.data.name}" ပစ္စည်းထည့်ပြီးပါပြီ`);
    } else {
      setIsError(true);
      setNotice(json.message || "ပစ္စည်းထည့်မရပါ");
    }
  }

  function startEditProduct(product: ProductRecord) {
    setEditingId(product.id);
    setEditPrice(String(product.price));
    setEditStock(String(product.stock));
  }

  async function handleSaveProduct(productId: string) {
    setNotice(null);
    setIsError(false);

    const res = await fetch(`/api/products/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        price: Number(editPrice),
        stock: Number(editStock),
      }),
    });
    const json = await res.json();

    if (res.ok && json.success) {
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? json.data : p)),
      );
      setEditingId(null);
      setNotice(`"${json.data.name}" အချက်အလက် ပြင်ပြီးပါပြီ`);
    } else {
      setIsError(true);
      setNotice(json.message || "ပြင်ဆင်မှု မအောင်မြင်ပါ");
    }
  }

  async function handleDeleteProduct(productId: string, productName: string) {
    setNotice(null);
    setIsError(false);

    const res = await fetch(`/api/products/${productId}`, {
      method: "DELETE",
    });
    const json = await res.json();

    if (res.ok && json.success) {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setNotice(`"${productName}" ပစ္စည်း ဖျက်ပြီးပါပြီ`);
    } else {
      setIsError(true);
      setNotice(json.message || "ပစ္စည်းဖျက်မရပါ");
    }
  }

  async function handleStatusChange(orderId: string, status: string) {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o)),
      );
    }
  }

  const inputClass =
    "bg-surface text-main placeholder:text-subtle border border-line rounded-btn px-3 py-2 text-sm focus:outline-none focus:border-brand";

  return (
    <div className="space-y-8">
      {/* Add New Product Form */}
      <form
        onSubmit={handleSubmit(onAddProduct)}
        className="bg-surface text-main border border-line rounded-card p-6 grid grid-cols-1 sm:grid-cols-5 gap-3"
      >
        <div className="space-y-1">
          <input
            type="text"
            placeholder="ပစ္စည်းအမည်"
            {...register("name", { required: "ပစ္စည်းအမည် ထည့်ပါ" })}
            className={`${inputClass} w-full`}
          />
          {errors.name && (
            <p className="text-xs text-danger">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <input
            type="number"
            placeholder="ဈေးနှုန်း (MMK)"
            {...register("price", {
              required: "ဈေးနှုန်း ထည့်ပါ",
              min: { value: 1, message: "ဈေးနှုန်း မှန်ကန်ပါစေ" },
            })}
            className={`${inputClass} w-full`}
          />
          {errors.price && (
            <p className="text-xs text-danger">{errors.price.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <input
            type="number"
            placeholder="Stock"
            {...register("stock", {
              required: "Stock ထည့်ပါ",
              min: { value: 0, message: "0 အထက် ထည့်ပါ" },
            })}
            className={`${inputClass} w-full`}
          />
          {errors.stock && (
            <p className="text-xs text-danger">{errors.stock.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <input
            type="text"
            placeholder="Category"
            {...register("category", { required: "Category ထည့်ပါ" })}
            className={`${inputClass} w-full`}
          />
          {errors.category && (
            <p className="text-xs text-danger">{errors.category.message}</p>
          )}
        </div>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "ထည့်နေပါသည်..." : "ပစ္စည်းထည့်မည်"}
        </Button>

        <div className="sm:col-span-5 space-y-1">
          <input
            type="url"
            placeholder="Image URL"
            {...register("image", { required: "Image URL ထည့်ပါ" })}
            className={`${inputClass} w-full`}
          />
          {errors.image && (
            <p className="text-xs text-danger">{errors.image.message}</p>
          )}
        </div>

        {notice && (
          <p
            className={`text-sm font-medium sm:col-span-5 ${
              isError ? "text-danger" : "text-success"
            }`}
          >
            {notice}
          </p>
        )}
      </form>

      {/* Product Inventory Management */}
      <section className="bg-surface text-main border border-line rounded-card p-6 space-y-3">
        <h2 className="text-lg font-bold text-main">
          Products ({products.length})
        </h2>
        {products.length === 0 ? (
          <p className="text-sm text-subtle">ပစ္စည်းစာရင်း မရှိသေးပါ။</p>
        ) : (
          <div className="divide-y divide-line">
            {products.map((product) => {
              const isEditing = editingId === product.id;
              return (
                <div
                  key={product.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-4 text-sm"
                >
                  <div>
                    <p className="font-semibold text-main">{product.name}</p>
                    <p className="text-subtle text-xs">
                      {product.category} · {formatMMK(product.price)} · Stock:{" "}
                      {product.stock}
                    </p>
                  </div>

                  {isEditing ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                        className={`${inputClass} w-28 py-1.5`}
                        aria-label="Edit Price"
                      />
                      <input
                        type="number"
                        value={editStock}
                        onChange={(e) => setEditStock(e.target.value)}
                        className={`${inputClass} w-20 py-1.5`}
                        aria-label="Edit Stock"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveProduct(product.id)}
                        className="px-3 py-1.5 rounded-btn text-xs font-semibold bg-brand text-white"
                      >
                        သိမ်းမည်
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1.5 rounded-btn text-xs font-semibold bg-muted text-main border border-line"
                      >
                        မလုပ်တော့ပါ
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEditProduct(product)}
                        className="px-3 py-1.5 rounded-btn text-xs font-semibold bg-muted text-main border border-line hover:border-brand transition"
                      >
                        ပြင်မည်
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleDeleteProduct(product.id, product.name)
                        }
                        className="px-3 py-1.5 rounded-btn text-xs font-semibold text-danger bg-muted border border-line hover:opacity-80 transition"
                      >
                        ဖျက်မည်
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Orders Management */}
      <section className="bg-surface text-main border border-line rounded-card p-6 space-y-3">
        <h2 className="text-lg font-bold text-main">
          Orders ({orders.length})
        </h2>
        <div className="divide-y divide-line">
          {orders.map((order) => (
            <div
              key={order.id}
              className="py-3 flex flex-wrap items-center justify-between gap-4 text-sm"
            >
              <div>
                <p className="font-semibold text-main">
                  {order.orderCode} — {order.customerName} ({order.phone})
                </p>
                <p className="text-subtle">
                  {order.township} · {formatMMK(order.totalAmount)}
                </p>
              </div>
              <select
                value={order.status}
                onChange={(e) => handleStatusChange(order.id, e.target.value)}
                className="bg-surface text-main border border-line rounded-btn px-2.5 py-1.5 text-sm focus:outline-none focus:border-brand"
              >
                <option value="PENDING">PENDING</option>
                <option value="CONFIRMED">CONFIRMED</option>
                <option value="DELIVERING">DELIVERING</option>
                <option value="DELIVERED">DELIVERED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
