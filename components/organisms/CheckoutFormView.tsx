"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { YANGON_TOWNSHIPS } from "@/data/townships";
import { formatMMK } from "@/lib/formatCurrency";
import { Button } from "@/components/atoms/Button";
import type { CartItem } from "@/hooks/useCart";

interface CheckoutFormProps {
  items: CartItem[];
  subtotal: number;
  onOrderSuccess: () => void;
}

interface CheckoutFormValues {
  customerName: string;
  phone: string;
  township: string;
  address: string;
  paymentMethod: "KBZPAY" | "WAVEPAY" | "COD";
  transactionId?: string;
}

export function CheckoutFormView({
  items,
  subtotal,
  onOrderSuccess,
}: CheckoutFormProps) {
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

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          transactionId:
            values.paymentMethod === "COD" ? null : values.transactionId,
          items,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setIsError(true);
        setMessage(data.message || "မှာယူမှု မအောင်မြင်ပါ");
        return;
      }

      onOrderSuccess();
      reset();
      setIsError(false);
      setMessage(`အော်ဒါတင်ပြီးပါပြီ! Order Code: ${data.data.orderCode}`);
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
      className="bg-surface text-main border border-line rounded-card p-6 space-y-4"
    >
      <h2 className="text-xl font-bold text-main">Checkout</h2>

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
            minLength: { value: 7, message: "ဖုန်းနံပါတ် မမှန်ကန်ပါ" },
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
