"use client";

import { ChevronDown } from "lucide-react";

interface ProfileToggleButtonProps {
  label: string;
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
}

export function ProfileToggleButton({
  label,
  active,
  onClick,
  icon,
}: ProfileToggleButtonProps) {
  return (
    <button
      type="button"
      aria-expanded={active}
      onClick={onClick}
      className={`inline-flex items-center gap-2 min-h-10 px-4 py-2 rounded-btn border text-sm font-semibold transition ${
        active
          ? "bg-brand text-white border-brand"
          : "bg-surface text-main border-line hover:bg-muted"
      }`}
    >
      {icon}
      <span>{label}</span>
      <ChevronDown
        className={`w-4 h-4 transition-transform ${active ? "rotate-180" : ""}`}
      />
    </button>
  );
}
