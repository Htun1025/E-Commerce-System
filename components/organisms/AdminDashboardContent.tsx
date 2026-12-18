"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { formatMMK } from "@/lib/formatCurrency";
import { Button } from "@/components/atoms/Button";
import { CATEGORY_PRESETS, normalizeCategoryInput } from "@/lib/categories";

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

  // Separate filter state for viewing existing products by preset
  const [selectedPresetFilter, setSelectedPresetFilter] = useState<
    string | null
  >(null);

  // Inline product edit states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState("");
  const [editStock, setEditStock] = useState("");

  // Image upload / paste states
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [uploadingImage, setUploadingImage] = useState(false);

  const [notice, setNotice] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const {
    register,
    handleSubmit,
    resetField,
    setValue,
    watch,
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

  const currentImageUrl = watch("image");

  const existingCategories = products
    .map((p) => p.category?.trim())
    .filter(Boolean);

  const categoryOptions = Array.from(
    new Set([...CATEGORY_PRESETS.map((c) => c.label), ...existingCategories]),
  );

  const filteredProducts = selectedPresetFilter
    ? products.filter(
        (p) =>
          normalizeCategoryInput(
            p.category,
            existingCategories,
          ).toLowerCase() === selectedPresetFilter.toLowerCase(),
      )
    : products;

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

  useEffect(() => {
    return () => {
      if (previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleSelectedFile(file: File) {
    if (!file.type.startsWith("image/")) {
      setIsError(true);
      setNotice("ပုံဖိုင်သာ ရွေးချယ်ပါ");
      return;
    }

    if (previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }

    const objectUrl = URL.createObjectURL(file);
    setPendingFile(file);
    setPreviewUrl(objectUrl);
    setIsError(false);
    setNotice(
      `"${file.name || "Pasted Image"}" ရွေးပြီးပါပြီ (Save နှိပ်ရင် တင်ပါမည်)`,
    );
  }

  function handleFormPaste(e: React.ClipboardEvent<HTMLFormElement>) {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (const item of items) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          handleSelectedFile(file);
          return;
        }
      }
    }
  }

  async function uploadImageFile(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/uploads", {
      method: "POST",
      body: formData,
    });
    const json = await res.json();

    if (!res.ok || !json.success || !json.url) {
      throw new Error(json.message || "ပုံတင်ခြင်း မအောင်မြင်ပါ");
    }
    return String(json.url);
  }

  async function onAddProduct(values: AddProductFormValues) {
    setNotice(null);
    setIsError(false);

    let finalImageUrl = values.image.trim();

    if (pendingFile) {
      setUploadingImage(true);
      try {
        finalImageUrl = await uploadImageFile(pendingFile);
      } catch (err) {
        setUploadingImage(false);
        setIsError(true);
        setNotice(err instanceof Error ? err.message : "ပုံတင်မရပါ");
        return;
      }
      setUploadingImage(false);
    }

    if (!finalImageUrl) {
      setIsError(true);
      setNotice("Image URL သို့မဟုတ် ပုံတစ်ခု ထည့်ပါ");
      return;
    }

    const normalizedCategory = normalizeCategoryInput(
      values.category,
      existingCategories,
    );
    setValue("category", normalizedCategory, { shouldValidate: true });

    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...values,
        category: normalizedCategory,
        image: finalImageUrl,
      }),
    });
    const json = await res.json();

    if (res.ok && json.success) {
      resetField("name");
      resetField("price");
      setValue("image", finalImageUrl);
      setPendingFile(null);
      if (previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
      setPreviewUrl("");
      setProducts((prev) => [json.data, ...prev]);
      setNotice(
        `"${json.data.name}" (${json.data.category}) ပစ္စည်းထည့်ပြီးပါပြီ`,
      );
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

  const activePreview = previewUrl || currentImageUrl;

  return (
    <div className="space-y-8">
      {/* Add New Product Form (Category input only) */}
      <form
        onSubmit={handleSubmit(onAddProduct)}
        onPaste={handleFormPaste}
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
            list="category-presets"
            placeholder="Category (e.g. Food, Fruit, Fashion)"
            autoComplete="off"
            {...register("category", { required: "Category ထည့်ပါ" })}
            className={`${inputClass} w-full`}
          />
          <datalist id="category-presets">
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat} />
            ))}
          </datalist>
          {errors.category && (
            <p className="text-xs text-danger">{errors.category.message}</p>
          )}
        </div>

        <Button type="submit" disabled={isSubmitting || uploadingImage}>
          {uploadingImage
            ? "ပုံတင်နေပါသည်..."
            : isSubmitting
              ? "ထည့်နေပါသည်..."
              : "ပစ္စည်းထည့်မည်"}
        </Button>

        {/* Gallery Upload + Clipboard Paste + URL */}
        <div className="sm:col-span-5 rounded-btn border border-dashed border-line bg-muted/30 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {activePreview && (
                <img
                  src={activePreview}
                  alt="Preview"
                  className="w-14 h-14 rounded-btn object-cover border border-line shrink-0"
                />
              )}
              <div className="text-xs space-y-0.5 min-w-0">
                <p className="font-semibold text-main">
                  Gallery မှ ရွေးပါ သို့မဟုတ် Copy ကူးထားသော ပုံကို Paste
                  (Ctrl+V) လုပ်ပါ
                </p>
                <p className="text-subtle truncate">
                  {pendingFile
                    ? `Selected: ${pendingFile.name || "clipboard-image"}`
                    : "URL ကိုလည်း အောက်တွင် တိုက်ရိုက်ထည့်နိုင်ပါသည်"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleSelectedFile(file);
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-btn text-xs font-semibold bg-surface text-main border border-line hover:border-brand transition"
              >
                Gallery မှ ရွေးမည်
              </button>
              {pendingFile && (
                <button
                  type="button"
                  onClick={() => {
                    setPendingFile(null);
                    if (previewUrl.startsWith("blob:")) {
                      URL.revokeObjectURL(previewUrl);
                    }
                    setPreviewUrl("");
                  }}
                  className="px-3 py-1.5 rounded-btn text-xs font-semibold bg-muted text-subtle border border-line hover:text-main transition"
                >
                  ဖြုတ်မည်
                </button>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <input
              type="text"
              placeholder="Image URL (optional if uploaded/pasted)"
              {...register("image", {
                validate: (value) =>
                  Boolean(pendingFile) ||
                  Boolean(value?.trim()) ||
                  "Image URL သို့မဟုတ် ပုံထည့်ပါ",
              })}
              className={`${inputClass} w-full`}
            />
            {errors.image && !pendingFile && (
              <p className="text-xs text-danger">{errors.image.message}</p>
            )}
          </div>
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

      {/* Product Inventory Management (Separate Presets Filter) */}
      <section className="bg-surface text-main border border-line rounded-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-main">
            Products ({filteredProducts.length}
            {selectedPresetFilter ? ` · ${selectedPresetFilter}` : ""})
          </h2>
          {selectedPresetFilter && (
            <button
              type="button"
              onClick={() => setSelectedPresetFilter(null)}
              className="text-xs font-semibold text-brand hover:underline"
            >
              အကုန်ပြမည်
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-subtle mr-1">Presets:</span>
          <button
            type="button"
            onClick={() => setSelectedPresetFilter(null)}
            className={`px-2.5 py-1 rounded-btn text-xs font-medium border transition ${
              selectedPresetFilter === null
                ? "bg-brand text-white border-brand"
                : "bg-muted text-main border-line hover:border-brand"
            }`}
          >
            All
          </button>
          {CATEGORY_PRESETS.map((preset) => {
            const isActive =
              selectedPresetFilter?.toLowerCase() ===
              preset.label.toLowerCase();

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  setSelectedPresetFilter((prev) =>
                    prev?.toLowerCase() === preset.label.toLowerCase()
                      ? null
                      : preset.label,
                  )
                }
                className={`px-2.5 py-1 rounded-btn text-xs font-medium border transition ${
                  isActive
                    ? "bg-brand text-white border-brand"
                    : "bg-muted text-main border-line hover:border-brand"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {filteredProducts.length === 0 ? (
          <p className="text-sm text-subtle">
            {selectedPresetFilter
              ? `${selectedPresetFilter} အောက်တွင် ထည့်ပြီးသား ပစ္စည်းမရှိသေးပါ။`
              : "ပစ္စည်းစာရင်း မရှိသေးပါ။"}
          </p>
        ) : (
          <div className="divide-y divide-line">
            {filteredProducts.map((product) => {
              const isEditing = editingId === product.id;
              return (
                <div
                  key={product.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-4 text-sm"
                >
                  <div className="flex items-center gap-3">
                    {product.image && (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-11 h-11 rounded-btn object-cover border border-line shrink-0"
                      />
                    )}
                    <div>
                      <p className="font-semibold text-main">{product.name}</p>
                      <p className="text-subtle text-xs">
                        {product.category} · {formatMMK(product.price)} · Stock:{" "}
                        {product.stock}
                      </p>
                    </div>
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
