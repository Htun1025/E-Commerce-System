"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/atoms/Button";
import { CATEGORY_PRESETS, normalizeCategoryInput } from "@/lib/categories";
import {
  ADMIN_INPUT_CLASS,
  DEFAULT_IMAGE_URL,
  type ProductRecord,
  safeReadJson,
} from "@/types/‌adminTypes";

interface AddProductFormValues {
  name: string;
  description: string;
  price: string;
  stock: string;
  category: string;
  image: string;
}

interface AddProductFormProps {
  existingCategories: string[];
  categoryOptions: string[];
  onCreated: (product: ProductRecord) => void;
  onNotify: (message: string, isError?: boolean) => void;
}

export function AddProductForm({
  existingCategories,
  categoryOptions,
  onCreated,
  onNotify,
}: AddProductFormProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewUrlRef = useRef<string>("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [uploadingImage, setUploadingImage] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AddProductFormValues>({
    defaultValues: {
      name: "",
      price: "",
      stock: "10",
      category: "Electronics",
      image: DEFAULT_IMAGE_URL,
    },
  });

  const currentImageUrl = watch("image");
  const activePreview = previewUrl || currentImageUrl;

  function setPreview(nextUrl: string) {
    if (previewUrlRef.current.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    previewUrlRef.current = nextUrl;
    setPreviewUrl(nextUrl);
  }

  function clearPendingUpload() {
    setPendingFile(null);
    setPreview("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  useEffect(() => {
    return () => {
      if (previewUrlRef.current.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  function handleSelectedFile(file: File) {
    if (!file.type.startsWith("image/")) {
      onNotify("ပုံဖိုင်သာ ရွေးချယ်ပါ", true);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPendingFile(file);
    setPreview(objectUrl);
    onNotify(
      `"${file.name || "Pasted Image"}" ရွေးပြီးပါပြီ (Save နှိပ်ရင် တင်ပါမည်)`,
      false,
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
    const json = await safeReadJson(res);

    if (!res.ok || !json.success || !json.url) {
      throw new Error(json.message || "ပုံတင်ခြင်း မအောင်မြင်ပါ");
    }
    return String(json.url);
  }

  async function onSubmit(values: AddProductFormValues) {
    let finalImageUrl = values.image.trim();

    if (pendingFile) {
      setUploadingImage(true);
      try {
        finalImageUrl = await uploadImageFile(pendingFile);
      } catch (err) {
        setUploadingImage(false);
        onNotify(err instanceof Error ? err.message : "ပုံတင်မရပါ", true);
        return;
      }
      setUploadingImage(false);
    }

    if (!finalImageUrl) {
      onNotify("Image URL သို့မဟုတ် ပုံတစ်ခု ထည့်ပါ", true);
      return;
    }

    const normalizedCategory = normalizeCategoryInput(
      values.category,
      existingCategories,
    );
    setValue("category", normalizedCategory, { shouldValidate: true });

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          price: Number(values.price),
          stock: Number(values.stock),
          category: normalizedCategory,
          image: finalImageUrl,
        }),
      });
      const json = await safeReadJson(res);

      if (res.ok && json.success) {
        reset({
          name: "",
          description: "",
          price: "",
          stock: values.stock || "10",
          category: normalizedCategory,
          image: DEFAULT_IMAGE_URL,
        });
        clearPendingUpload();
        onCreated(json.data);
        onNotify(
          `"${json.data.name}" (${json.data.category}) ပစ္စည်းထည့်ပြီးပါပြီ`,
          false,
        );
      } else {
        onNotify(json.message || "ပစ္စည်းထည့်မရပါ", true);
      }
    } catch {
      onNotify("ပစ္စည်းထည့်ရာတွင် ချိတ်ဆက်မှု မအောင်မြင်ပါ", true);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      onPaste={handleFormPaste}
      className="bg-surface text-main border border-line rounded-card p-6 grid grid-cols-1 sm:grid-cols-5 gap-3"
    >
      <div className="space-y-1">
        <input
          type="text"
          placeholder="ပစ္စည်းအမည်"
          {...register("name", { required: "ပစ္စည်းအမည် ထည့်ပါ" })}
          className={`${ADMIN_INPUT_CLASS} w-full`}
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
          className={`${ADMIN_INPUT_CLASS} w-full`}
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
          className={`${ADMIN_INPUT_CLASS} w-full`}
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
          className={`${ADMIN_INPUT_CLASS} w-full`}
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
      <div className="sm:col-span-5 space-y-1">
        <textarea
          rows={2}
          placeholder="ပစ္စည်းအကြောင်း အသေးစိတ် (Description - optional)"
          {...register("description")}
          className={`${ADMIN_INPUT_CLASS} w-full resize-y`}
        />
      </div>

      <Button type="submit" disabled={isSubmitting || uploadingImage}>
        {uploadingImage
          ? "ပုံတင်နေပါသည်..."
          : isSubmitting
            ? "ထည့်နေပါသည်..."
            : "ပစ္စည်းထည့်မည်"}
      </Button>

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
                Gallery မှ ရွေးပါ သို့မဟုတ် Copy ကူးထားသော ပုံကို Paste (Ctrl+V)
                လုပ်ပါ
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
                e.target.value = "";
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
                onClick={clearPendingUpload}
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
            className={`${ADMIN_INPUT_CLASS} w-full`}
          />
          {errors.image && !pendingFile && (
            <p className="text-xs text-danger">{errors.image.message}</p>
          )}
        </div>
      </div>
    </form>
  );
}
