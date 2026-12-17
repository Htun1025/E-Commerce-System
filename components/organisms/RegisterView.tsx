"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { Button } from "@/components/atoms/Button";

interface RegisterFormValues {
  name: string;
  username: string;
  phone: string;
  password: string;
}

export function RegisterView() {
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    defaultValues: {
      name: "",
      username: "",
      phone: "",
      password: "",
    },
  });

  async function onSubmit(values: RegisterFormValues) {
    setMessage(null);
    setIsError(false);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          username: values.username.trim(),
          phone: values.phone.trim(),
          password: values.password,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setIsError(true);
        setMessage(data.message || "Register မအောင်မြင်ပါ");
        return;
      }

      reset();
      setIsError(false);
      setMessage("အကောင့်ဖွင့်ပြီးပါပြီ။ Login ဝင်နိုင်ပါပြီ။");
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
        <h1 className="text-xl font-bold text-main">Create Account</h1>
        <p className="text-xs text-subtle mt-1">
          အကောင့်အသစ် ဖွင့်ရန် အချက်အလက်များ ဖြည့်ပါ
        </p>
      </div>

      <div className="space-y-1">
        <input
          type="text"
          placeholder="အမည်"
          {...register("name", { required: "အမည် ထည့်သွင်းပါ" })}
          className={inputClass}
        />
        {errors.name && (
          <p className="text-xs text-danger">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-1">
        <input
          type="text"
          autoComplete="username"
          placeholder="Username"
          {...register("username", {
            required: "Username ထည့်သွင်းပါ",
            minLength: {
              value: 3,
              message: "Username အနည်းဆုံး ၃ လုံး ရှိရပါမည်",
            },
            pattern: {
              value: /^[a-zA-Z0-9_.-]+$/,
              message: "Username တွင် စာလုံး၊ ဂဏန်းနှင့် _, ., - သာ သုံးပါ",
            },
          })}
          className={inputClass}
        />
        {errors.username && (
          <p className="text-xs text-danger">{errors.username.message}</p>
        )}
      </div>

      <div className="space-y-1">
        <input
          type="tel"
          autoComplete="tel"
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

      <div className="space-y-1">
        <input
          type="password"
          autoComplete="new-password"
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
        {isSubmitting ? "ဖွင့်နေပါသည်..." : "Register"}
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
        အကောင့်ရှိပြီးသားလား?{" "}
        <Link
          href="/auth/login"
          className="text-brand font-medium hover:underline"
        >
          Login ဝင်ရန်
        </Link>
      </p>
    </form>
  );
}
