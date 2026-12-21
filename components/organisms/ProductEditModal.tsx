"use client";

import { useEffect, useRef, useState } from "react";
import { normalizeCategoryInput } from "@/lib/categories";
import {
  ADMIN_INPUT_CLASS,
  type ProductRecord,
  safeReadJson,
} from "@/types/‌adminTypes";

interface ProductEditModalProps {
  product: ProductRecord | null;
  existingCategories: string[];
  categoryOptions: string[];
  onClose: () => void;
  onUpdated: (product: ProductRecord) => void;
  onNotify: (message: string, isError?: boolean) => void;
}

export function ProductEditModal({
  product,
  existingCategories,
  categoryOptions,
  onClose,
  onUpdated,
  onNotify,
}: ProductEditModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [category, setCategory] = useState("");
  const [image, setImage] = useState("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewUrlRef = useRef<string>("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  function setPreview(nextUrl: string) {
    if (previewUrlRef.current.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    previewUrlRef.current = nextUrl;
    setPreviewUrl(nextUrl);
  }

  function clearPendingFile() {
    setPendingFile(null);
    setPreview("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  useEffect(() => {
    if (!product) return;
    setName(product.name);
    setDescription(product.description ?? "");
    setPrice(String(product.price));
    setStock(String(product.stock));
    setCategory(product.category);
    setImage(product.image);
    clearPendingFile();
  }, [product]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  if (!product) return null;

  function handleSelectedFile(file: File) {
    if (!file.type.startsWith("image/")) {
      onNotify("ပုံဖိုင်သာ ရွေးချယ်ပါ", true);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setPendingFile(file);
    setPreview(objectUrl);
  }

  function handlePaste(e: React.ClipboardEvent<HTMLDivElement>) {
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

  async function uploadFile(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/uploads", {
      method: "POST",
      body: formData,
    });
    const json = await safeReadJson(res);
    if (!res.ok || !json.success || !json.url) {
      throw new Error(json.message || "ပုံတင်ခြင်း မအောင်မြင်ပါ");
    }
    return String(json.url);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;

    const trimmedName = name.trim();
    const priceNum = Number(price);
    const stockNum = Number(stock);
    const normalizedCategory = normalizeCategoryInput(
      category,
      existingCategories,
    );

    if (!trimmedName) {
      onNotify("ပစ္စည်းအမည် ထည့်ပါ", true);
      return;
    }
    if (
      !Number.isFinite(priceNum) ||
      priceNum < 1 ||
      !Number.isFinite(stockNum) ||
      stockNum < 0
    ) {
      onNotify("ဈေးနှုန်းနှင့် Stock ကို မှန်ကန်စွာ ထည့်ပါ", true);
      return;
    }
    if (!normalizedCategory) {
      onNotify("Category ထည့်ပါ", true);
      return;
    }

    let finalImageUrl = image.trim();

    if (pendingFile) {
      setUploading(true);
      try {
        finalImageUrl = await uploadFile(pendingFile);
      } catch (err) {
        setUploading(false);
        onNotify(err instanceof Error ? err.message : "ပုံတင်မရပါ", true);
        return;
      }
      setUploading(false);
    }

    if (!finalImageUrl) {
      onNotify("Image URL သို့မဟုတ် ပုံတစ်ခု ထည့်ပါ", true);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          description: description.trim() || null,
          price: priceNum,
          stock: stockNum,
          category: normalizedCategory,
          image: finalImageUrl,
        }),
      });
      const json = await safeReadJson(res);

      if (res.ok && json.success) {
        onUpdated(json.data);
        onNotify(`"${json.data.name}" အချက်အလက် ပြင်ပြီးပါပြီ`, false);
        onClose();
      } else {
        onNotify(json.message || "ပြင်ဆင်မှု မအောင်မြင်ပါ", true);
      }
    } catch {
      onNotify("ပြင်ဆင်ရာတွင် ချိတ်ဆက်မှု မအောင်မြင်ပါ", true);
    } finally {
      setSaving(false);
    }
  }

  const activePreview = previewUrl || image;
  const busy = uploading || saving;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-card border border-line bg-surface text-main p-6 space-y-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
        onPaste={handlePaste}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-main">ပစ္စည်းပြင်ရန်</h3>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="px-2.5 py-1 rounded-btn text-xs font-semibold bg-muted text-subtle border border-line hover:text-main"
          >
            ပိတ်မည်
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-3">
          <div className="flex items-center gap-3 rounded-btn border border-line bg-muted/30 p-3">
            {activePreview && (
              <img
                src={activePreview}
                alt={name || product.name}
                className="w-16 h-16 rounded-btn object-cover border border-line shrink-0"
              />
            )}
            <div className="flex-1 min-w-0 space-y-2">
              <p className="text-xs text-subtle truncate">
                {pendingFile
                  ? `Selected: ${pendingFile.name || "pasted-image"}`
                  : "Gallery မှ ရွေးပါ သို့မဟုတ် Paste လုပ်ပါ"}
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleSelectedFile(f);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1 rounded-btn text-xs font-semibold bg-surface text-main border border-line hover:border-brand"
                >
                  Gallery မှ ရွေးမည်
                </button>
                {pendingFile && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={clearPendingFile}
                    className="px-3 py-1 rounded-btn text-xs font-semibold bg-muted text-subtle border border-line"
                  >
                    ဖြုတ်မည်
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-subtle">ပစ္စည်းအမည်</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} w-full`}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-subtle">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="ပစ္စည်းအကြောင်း အသေးစိတ် (optional)"
              className={`${ADMIN_INPUT_CLASS} w-full resize-y`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-subtle">ဈေးနှုန်း (MMK)</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} w-full`}
                min={1}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-subtle">Stock</label>
              <input
                type="number"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} w-full`}
                min={0}
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-subtle">Category</label>
            <input
              type="text"
              list="modal-category-presets"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} w-full`}
              required
            />
            <datalist id="modal-category-presets">
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-subtle">Image URL</label>
            <input
              type="text"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} w-full`}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="px-4 py-2 rounded-btn text-xs font-semibold bg-muted text-main border border-line"
            >
              မလုပ်တော့ပါ
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-btn text-xs font-semibold bg-brand text-white disabled:opacity-50"
            >
              {uploading
                ? "ပုံတင်နေသည်..."
                : saving
                  ? "သိမ်းနေသည်..."
                  : "သိမ်းမည်"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
