"use client";

import { ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/i18n/LanguageContext";
import { cn } from "@/lib/utils";

/**
 * Botón flotante del carrito, justo ENCIMA del botón flotante de WhatsApp.
 * - Mismo tamaño (56 px) y mismo eje (right-5) que WhatsApp, con 12 px de separación:
 *   WhatsApp: bottom 20 px → alto 56 px → hueco 12 px → carrito en bottom 88 px (5.5rem).
 * - Siempre visible; muestra el contador cuando hay productos.
 * - Se oculta mientras el carrito está abierto (el drawer ya cubre la pantalla).
 * El ícono del carrito del header (CartButton) se mantiene igual.
 */
export default function FloatingCartButton() {
  const { totals, openCart, isOpen, hydrated, lastAdded } = useCart();
  const { t } = useLanguage();
  const count = hydrated ? totals.itemCount : 0;

  return (
    <button
      type="button"
      onClick={openCart}
      aria-label={count > 0 ? t.cart.openWith(count) : t.cart.open}
      tabIndex={isOpen ? -1 : 0}
      className={cn(
        "fixed bottom-[5.5rem] right-5 z-40 grid h-14 w-14 touch-manipulation place-items-center rounded-full bg-brand-orange text-black shadow-xl shadow-black/40 ring-2 ring-brand-black/40 transition-all duration-200 hover:scale-110 hover:bg-brand-orange-dark active:scale-95",
        isOpen ? "pointer-events-none scale-75 opacity-0" : "opacity-100",
      )}
    >
      <ShoppingBag className="h-6 w-6" aria-hidden="true" />
      {count > 0 && (
        <span
          // la key reinicia la animación cada vez que se agrega algo
          key={lastAdded?.at ?? 0}
          className="absolute -right-1 -top-1 grid h-6 min-w-[24px] animate-cart-bump place-items-center rounded-full bg-white px-1.5 text-xs font-bold leading-none text-black ring-2 ring-brand-orange"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}
