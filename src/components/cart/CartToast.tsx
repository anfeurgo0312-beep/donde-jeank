"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { cn, formatPrice } from "@/lib/utils";
import { useLanguage } from "@/i18n/LanguageContext";
import { FaceMark } from "@/components/ui/Logo";

/**
 * 1) Aviso flotante "Agregado al carrito" (arriba a la derecha).
 * 2) Barra inferior "Ver carrito" en móvil cuando hay productos.
 */
export default function CartToast() {
  const { lastAdded, openCart, isOpen, totals, hydrated } = useCart();
  const { t, tr } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!lastAdded) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 2600);
    return () => clearTimeout(t);
  }, [lastAdded]);

  const showBar = hydrated && totals.itemCount > 0 && !isOpen;

  return (
    <>
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "fixed right-4 top-20 z-[55] flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-2xl border border-emerald-500/30 bg-brand-surface/95 py-3 pl-4 pr-3 shadow-2xl backdrop-blur transition-all duration-300 lg:top-24",
          visible && !isOpen ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-3 opacity-0",
        )}
      >
        <FaceMark className={cn("h-7 origin-bottom", visible && "motion-safe:animate-wiggle")} />
        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
        <p className="truncate text-sm font-semibold text-white">
          {tr(lastAdded?.name)} <span className="font-normal text-brand-muted">{t.cart.added}</span>
        </p>
        <button type="button" onClick={openCart} className="shrink-0 rounded-full bg-brand-orange px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-black hover:bg-brand-orange-dark">
          {t.cart.view}
        </button>
      </div>

      {/* Barra móvil (deja libre la esquina del botón flotante de WhatsApp) */}
      <button
        type="button"
        onClick={openCart}
        tabIndex={showBar ? 0 : -1}
        aria-hidden={!showBar}
        className={cn(
          "fixed bottom-5 left-4 right-24 z-40 flex h-14 items-center justify-between gap-3 rounded-full bg-brand-orange px-5 font-bold uppercase tracking-wide text-black shadow-xl shadow-black/40 transition-all duration-300 sm:hidden",
          showBar ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-24 opacity-0",
        )}
      >
        <span className="flex items-center gap-2 text-sm">
          <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          {t.cart.view}
          <span className="rounded-full bg-black px-2 py-0.5 text-xs text-brand-orange">{totals.itemCount}</span>
        </span>
        <span className="tabular-nums">{formatPrice(totals.total)}</span>
      </button>
    </>
  );
}
