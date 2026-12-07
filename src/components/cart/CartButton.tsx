"use client";

import { ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/i18n/LanguageContext";

/** Ícono del carrito con contador (Navbar). */
export default function CartButton({ className }: { className?: string }) {
  const { totals, openCart, hydrated, lastAdded } = useCart();
  const { t } = useLanguage();
  const count = hydrated ? totals.itemCount : 0;

  return (
    <button
      type="button"
      onClick={openCart}
      aria-label={count > 0 ? t.cart.openWith(count) : t.cart.open}
      className={cn(
        "relative grid h-10 w-10 place-items-center rounded-full border border-white/10 text-white transition-colors hover:border-brand-orange hover:text-brand-orange",
        className,
      )}
    >
      <ShoppingBag className="h-5 w-5" aria-hidden="true" />
      {count > 0 && (
        <span
          // la key reinicia la animación cada vez que se agrega algo
          key={lastAdded?.at ?? 0}
          className="absolute -right-1.5 -top-1.5 grid h-5 min-w-[20px] animate-cart-bump place-items-center rounded-full bg-brand-orange px-1 text-[11px] font-bold leading-none text-black ring-2 ring-brand-black"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}
