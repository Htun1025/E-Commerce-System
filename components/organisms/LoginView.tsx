"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/atoms/Button";

interface LoginFormValues {
  phone: string;
  password: string;
}

export function LoginView() {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    defaultValues: {
      phone: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginFormValues) {
    setMessage(null);
    setIsError(false);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();

      if (!res.ok || (data.success === false && !data.user)) {
        setIsError(true);
        setMessage(data.message || data.error || "Login မအောင်မြင်ပါ");
        return;
      }

      setMessage("အကောင့်ဝင်ပြီးပါပြီ။ Dashboard သို့ သွားနေပါသည်...");
      router.replace("/dashboard");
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
      className="bg-surface text-main border border-line rounded-card p-6 max-w-md w-full mx-auto space-y-4"
    >
      <div>
        <h1 className="text-xl font-bold text-main">Login</h1>
        <p className="text-xs text-subtle mt-1">
          ဖုန်းနံပါတ်နှင့် စကားဝှက်ဖြင့် ဝင်ရောက်ပါ
        </p>
      </div>

      <div className="space-y-1">
        <input
          type="tel"
          placeholder="ဖုန်းနံပါတ် (09xxxxxxxxx)"
          {...register("phone", { required: "ဖုန်းနံပါတ် ထည့်သွင်းပါ" })}
          className={inputClass}
        />
        {errors.phone && (
          <p className="text-xs text-danger">{errors.phone.message}</p>
        )}
      </div>

      <div className="space-y-1">
        <input
          type="password"
          placeholder="စကားဝှက် (Password)"
          {...register("password", {
            required: "စကားဝှက် ထည့်သွင်းပါ",
            minLength: { value: 6, message: "အနည်းဆုံး ၆ လုံး ရှိရပါမည်" },
          })}
          className={inputClass}
        />
        {errors.password && (
          <p className="text-xs text-danger">{errors.password.message}</p>
        )}
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "ဝင်ရောက်နေပါသည်..." : "Login"}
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

      <p className="text-xs text-subtle text-center">
        အကောင့်မရှိသေးဘူးလား?{" "}
        <Link
          href="/auth/register"
          className="text-brand font-medium hover:underline"
        >
          Register လုပ်ရန်
        </Link>
      </p>
    </form>
  );
}
