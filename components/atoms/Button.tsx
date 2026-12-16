import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "danger";
}

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  const styles = {
    primary: "bg-emerald-600 hover:bg-emerald-700 text-white",
    outline: "border border-slate-300 hover:bg-slate-50 text-slate-700",
    danger: "bg-rose-600 hover:bg-rose-700 text-white",
  };

  return (
    <button
      className={`px-4 py-2 rounded-lg font-medium text-sm transition disabled:opacity-50 ${styles[variant]} ${className}`}
      {...props}
    />
  );
}
