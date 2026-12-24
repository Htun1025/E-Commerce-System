"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { YANGON_TOWNSHIPS } from "@/data/townships";
import { formatMMK } from "@/lib/formatCurrency";
import { Button } from "@/components/atoms/Button";
import type { CartItem } from "@/hooks/useCart";

interface CheckoutFormProps {
  items: CartItem[];
  subtotal: number;
  onOrderSuccess: () => void;
  ordersPath?: string;
}

interface CheckoutFormValues {
  customerName: string;
  phone: string;
  township: string;
  address: string;
  paymentMethod: "KBZPAY" | "WAVEPAY" | "COD";
  transactionId?: string;
}

const MYANMAR_PHONE_REGEX = /^09\d{7,9}$/;

function normalizeMyanmarPhone(phone: string): string {
  return phone
    .trim()
    .replace(/[\s-]/g, "")
    .replace(/^(\+?959)/, "09");
}

export function CheckoutFormView({
  items,
  subtotal,
  onOrderSuccess,
  ordersPath = "/orders",
}: CheckoutFormProps) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const deliveryFee = subtotal === 0 ? 0 : subtotal >= 100000 ? 0 : 3000;
  const total = subtotal + deliveryFee;

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    defaultValues: {
      customerName: "",
      phone: "",
      township: YANGON_TOWNSHIPS[0],
      address: "",
      paymentMethod: "KBZPAY",
      transactionId: "",
    },
  });

  const paymentMethod = watch("paymentMethod");

  async function onSubmit(values: CheckoutFormValues) {
    setMessage(null);
    setIsError(false);

    if (items.length === 0) {
      setIsError(true);
      setMessage("ခြင်းတောင်းထဲတွင် ပစ္စည်းမရှိပါ");
      return;
    }

    const normalizedPhone = normalizeMyanmarPhone(values.phone);
    if (!MYANMAR_PHONE_REGEX.test(normalizedPhone)) {
      setIsError(true);
      setMessage("ဖုန်းနံပါတ်ကို 09 ဖြင့်စ၍ မှန်ကန်စွာ ထည့်ပါ");
      return;
    }

    const payload = {
      customerName: values.customerName.trim(),
      phone: normalizedPhone,
      township: values.township,
      address: values.address.trim(),
      paymentMethod: values.paymentMethod,
      transactionId:
        values.paymentMethod === "COD"
          ? null
          : values.transactionId?.trim() || null,
      items: items.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setIsError(true);
        setMessage(data.message || "မှာယူမှု မအောင်မြင်ပါ");
        return;
      }

      onOrderSuccess();
      reset();
      router.push(ordersPath);
      router.refresh();
    } catch {
      setIsError(true);
      setMessage("Network error ဖြစ်နေပါသည်");
    }
  }

  const inputClass =
    "w-full bg-surface text-main placeholder:text-subtle border border-line rounded-btn px-3 py-2 text-sm focus:outline-none focus:border-brand";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="bg-surface text-main border border-line rounded-card p-3 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-main">Checkout</h2>
        <span className="text-xs text-subtle">{items.length} မျိုး</span>
      </div>

      {/* မှာထားတဲ့ ပစ္စည်းများ ပြန်လည်စစ်ဆေးရန် */}
      <div className="rounded-xl border border-line bg-muted/40 p-3.5 space-y-3">
        <p className="text-xs font-semibold text-main">
          မှာယူမည့် ပစ္စည်းစာရင်း
        </p>

        <div className="divide-y divide-line">
          {items.map((item) => (
            <div
              key={item.id}
              className="py-2 flex items-center justify-between gap-3 text-sm"
            >
              <div className="flex items-center gap-3 min-w-0">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-11 w-11 rounded-lg object-cover bg-muted shrink-0"
                  />
                ) : (
                  <div className="h-11 w-11 rounded-lg bg-muted flex items-center justify-center text-[10px] text-subtle shrink-0">
                    No Img
                  </div>
                )}

                <div className="min-w-0">
                  <p className="font-medium text-main truncate">{item.name}</p>
                  <p className="text-xs text-subtle">
                    {formatMMK(item.price)} × {item.quantity}
                  </p>
                </div>
              </div>

              <span className="font-semibold text-main shrink-0">
                {formatMMK(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-line space-y-1 text-xs">
          <div className="flex justify-between text-subtle">
            <span>ပစ္စည်းတန်ဖိုး</span>
            <span className="text-main font-medium">{formatMMK(subtotal)}</span>
          </div>
          <div className="flex justify-between text-subtle">
            <span>ပို့ဆောင်ခ</span>
            <span className="text-main font-medium">
              {deliveryFee === 0 ? "Free" : formatMMK(deliveryFee)}
            </span>
          </div>
          <div className="pt-1 flex justify-between text-sm font-bold text-main">
            <span>စုစုပေါင်း</span>
            <span>{formatMMK(total)}</span>
          </div>
        </div>
      </div>

      {/* Customer & Delivery Details */}
      <div className="space-y-2 ">
        <div className="space-y-1">
          <input
            type="text"
            placeholder="အမည်"
            {...register("customerName", { required: "အမည် ထည့်သွင်းပါ" })}
            className={inputClass}
          />
          {errors.customerName && (
            <p className="text-xs text-danger">{errors.customerName.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <input
            type="tel"
            placeholder="ဖုန်းနံပါတ် (09xxxxxxxxx)"
            {...register("phone", {
              required: "ဖုန်းနံပါတ် ထည့်သွင်းပါ",
              validate: (value) =>
                MYANMAR_PHONE_REGEX.test(normalizeMyanmarPhone(value)) ||
                "ဖုန်းနံပါတ်ကို 09 ဖြင့်စ၍ မှန်ကန်စွာ ထည့်ပါ",
            })}
            className={inputClass}
          />
          {errors.phone && (
            <p className="text-xs text-danger">{errors.phone.message}</p>
          )}
        </div>

        <select {...register("township")} className={inputClass}>
          {YANGON_TOWNSHIPS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <div className="space-y-1">
          <textarea
            rows={2}
            placeholder="လမ်း / အိမ်အမှတ် / အသေးစိတ်လိပ်စာ"
            {...register("address", { required: "လိပ်စာ ထည့်သွင်းပါ" })}
            className={inputClass}
          />
          {errors.address && (
            <p className="text-xs text-danger">{errors.address.message}</p>
          )}
        </div>

        <select {...register("paymentMethod")} className={inputClass}>
          <option value="KBZPAY">KBZPay</option>
          <option value="WAVEPAY">WavePay</option>
          <option value="COD">Cash on Delivery (COD)</option>
        </select>

        {paymentMethod !== "COD" && (
          <div className="space-y-1">
            <input
              type="text"
              placeholder="Transaction ID / လွှဲပြောင်းအမှတ်"
              {...register("transactionId", {
                validate: (value) =>
                  value && value.trim().length > 0
                    ? true
                    : "Transaction ID ထည့်သွင်းပါ",
              })}
              className={inputClass}
            />
            {errors.transactionId && (
              <p className="text-xs text-danger">
                {errors.transactionId.message}
              </p>
            )}
          </div>
        )}
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "တင်နေပါသည်..." : `မှာယူမည် (${formatMMK(total)})`}
      </Button>

      {message && (
        <p
          className={`text-sm font-medium ${
            isError ? "text-danger" : "text-success"
          }`}
        >
          {message}
        </p>
      )}
    </form>
  );
}
