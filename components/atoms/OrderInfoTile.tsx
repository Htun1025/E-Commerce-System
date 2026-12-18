"use client";

interface OrderInfoTileProps {
  label: string;
  value: string;
  mono?: boolean;
  spanTwo?: boolean;
}

export function OrderInfoTile({
  label,
  value,
  mono = false,
  spanTwo = false,
}: OrderInfoTileProps) {
  return (
    <div
      className={`rounded-lg bg-muted/50 px-3.5 py-2.5 ${
        spanTwo ? "sm:col-span-2" : ""
      }`}
    >
      <p className="text-[11px] text-subtle">{label}</p>
      <p
        className={`mt-0.5 text-sm font-medium text-main ${
          mono ? "font-mono text-xs break-all" : "break-words"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
