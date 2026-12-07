"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { cn } from "@/lib/utils";

type Props = {
  value: number;
  onIncrement: () => void;
  onDecrement: () => void;
  max?: number;
  /** Muestra papelera cuando la cantidad es 1 (en el carrito) */
  trashAtOne?: boolean;
  size?: "sm" | "md";
  label?: string;
};

export default function QuantityStepper({ value, onIncrement, onDecrement, max = 99, trashAtOne, size = "md", label = "" }: Props) {
  const { t } = useLanguage();
  const btn = size === "sm" ? "h-8 w-8" : "h-11 w-11";
  const showTrash = trashAtOne && value <= 1;

  return (
    <div className="inline-flex items-center rounded-full border border-white/10 bg-brand-black">
      <button
        type="button"
        onClick={onDecrement}
        disabled={!trashAtOne && value <= 1}
        aria-label={showTrash ? t.cart.qty.remove(label) : t.cart.qty.minus(label)}
        className={cn(
          "grid place-items-center rounded-full transition-colors disabled:opacity-30",
          btn,
          showTrash ? "text-red-400 hover:bg-brand-red/15" : "text-white hover:bg-white/10",
        )}
      >
        {showTrash ? <Trash2 className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
      </button>
      <span className={cn("min-w-[2ch] text-center font-bold tabular-nums", size === "sm" ? "text-sm" : "text-base")} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={onIncrement}
        disabled={value >= max}
        aria-label={t.cart.qty.plus(label)}
        className={cn("grid place-items-center rounded-full text-white transition-colors hover:bg-white/10 disabled:opacity-30", btn)}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
