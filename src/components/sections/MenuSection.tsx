"use client";

import { useState } from "react";
import { ArrowRight, Beef, Check, CupSoda, Droplets, Flame, Package, Plus, Sandwich, SlidersHorizontal, Truck, Utensils } from "lucide-react";
import type { MenuCategory, MenuItem, MenuTag } from "@/types";
import { menu, shop } from "@/data/restaurant";
import { useCart } from "@/context/CartContext";
import SectionHeading from "@/components/ui/SectionHeading";
import ImagePlaceholder from "@/components/ui/ImagePlaceholder";
import ProductModal from "@/components/cart/ProductModal";
import { cn, formatPrice } from "@/lib/utils";

const icons: Record<MenuCategory["icon"], typeof Flame> = {
  sandwich: Sandwich,
  flame: Flame,
  droplets: Droplets,
  "cup-soda": CupSoda,
  utensils: Utensils,
  beef: Beef,
  package: Package,
};

const tagStyles: Record<MenuTag, string> = {
  Popular: "bg-brand-red text-white",
  "Original Recipe": "bg-brand-orange text-black",
  Picante: "bg-red-950 text-red-300 border border-red-800",
  Nuevo: "bg-white text-black",
  Vegetariano: "bg-emerald-900 text-emerald-200",
  "Para compartir": "bg-amber-400 text-black",
  Combo: "bg-brand-co-blue text-brand-co-yellow",
};

/** true si el producto requiere elegir algo antes de agregar (ej. bebida del combo, tamaño) */
const needsChoice = (item: MenuItem) =>
  (item.optionGroups ?? []).some((g) => g.type === "single" && g.required && g.options.length > 1);

function ProductCard({ item, onCustomize }: { item: MenuItem; onCustomize: (item: MenuItem) => void }) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const soldOut = item.available === false;
  const hasOptions = (item.optionGroups?.length ?? 0) > 0;

  const quickAdd = () => {
    if (needsChoice(item)) return onCustomize(item);
    const res = addItem(item.id);
    if (res.ok) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1200);
    }
  };

  return (
    <article
      className={cn(
        "group flex gap-4 rounded-2xl border border-white/10 bg-brand-surface p-4 transition-colors hover:border-brand-orange/50 sm:p-5",
        soldOut && "opacity-60",
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        {item.tags && item.tags.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {item.tags.map((tag) => (
              <span key={tag} className={cn("rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider", tagStyles[tag])}>
                {tag}
              </span>
            ))}
          </div>
        )}
        <h3 className="font-display text-2xl uppercase leading-tight tracking-wide sm:text-[1.7rem]">{item.name}</h3>
        <p className="mt-1 line-clamp-3 flex-1 text-sm leading-relaxed text-brand-muted">{item.description}</p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-auto font-display text-2xl text-brand-orange">
            {needsChoice(item) && <span className="mr-1 font-sans text-[10px] font-bold uppercase tracking-wider text-brand-muted">Desde</span>}
            {formatPrice(item.price)}
          </span>

          {hasOptions && !needsChoice(item) && !soldOut && (
            <button
              type="button"
              onClick={() => onCustomize(item)}
              aria-label={`Agregar adiciones o salsas a ${item.name}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/15 px-3 text-xs font-bold uppercase tracking-wide text-brand-muted transition-colors hover:border-brand-orange hover:text-brand-orange"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden min-[400px]:inline">Adiciones</span>
            </button>
          )}

          <button
            type="button"
            onClick={quickAdd}
            disabled={soldOut}
            aria-label={soldOut ? `${item.name} agotado` : `Agregar ${item.name} al carrito`}
            className={cn(
              "inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-xs font-bold uppercase tracking-wide transition-all active:scale-95 disabled:cursor-not-allowed",
              justAdded ? "bg-emerald-500 text-black" : "bg-brand-orange text-black hover:bg-brand-orange-dark disabled:bg-white/10 disabled:text-white/40",
            )}
          >
            {soldOut ? (
              "Agotado"
            ) : justAdded ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" /> Listo
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" /> {needsChoice(item) ? "Elegir" : "Agregar"}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Foto: si `item.image` no existe se muestra el placeholder */}
      <ImagePlaceholder
        src={item.image}
        alt={item.name}
        label="Foto"
        className="aspect-square w-24 shrink-0 self-start rounded-xl sm:w-28"
        sizes="112px"
      />
    </article>
  );
}

export default function MenuSection() {
  const [activeId, setActiveId] = useState(menu[0].id);
  const [customizing, setCustomizing] = useState<MenuItem | null>(null);
  const { totals, openCart, hydrated } = useCart();
  const active = menu.find((c) => c.id === activeId) ?? menu[0];

  return (
    <section id="menu" className="section relative border-y border-white/5 bg-brand-surface/40">
      <div className="container">
        <SectionHeading
          eyebrow="Menú · Ordena aquí"
          title={<>Sabor <span className="text-gradient-fire">original</span> desde 1994</>}
          description="Arma tu pedido, elige Pickup o Delivery y confírmalo por WhatsApp. Precios en USD + impuesto."
        />

        {/* Tabs de categorías — scroll horizontal en móvil */}
        <div className="-mx-5 mb-10 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0">
          <div role="tablist" aria-label="Categorías del menú" className="mx-auto flex w-max gap-2 rounded-full border border-white/10 bg-brand-black p-1.5">
            {menu.map((cat) => {
              const Icon = icons[cat.icon];
              const selected = cat.id === activeId;
              return (
                <button
                  key={cat.id}
                  role="tab"
                  id={`tab-${cat.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${cat.id}`}
                  onClick={() => setActiveId(cat.id)}
                  className={cn(
                    "flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold uppercase tracking-wide transition-all sm:px-5",
                    selected ? "bg-brand-orange text-black" : "text-brand-muted hover:text-white",
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        <div role="tabpanel" id={`panel-${active.id}`} aria-labelledby={`tab-${active.id}`}>
          {active.description && <p className="mb-6 text-center text-brand-muted">{active.description}</p>}
          <div className="grid gap-4 md:grid-cols-2 lg:gap-5">
            {active.items.map((item) => (
              <ProductCard key={item.id} item={item} onCustomize={setCustomizing} />
            ))}
          </div>

          {/* Enlace a la tienda de salsas (frascos + envío nacional) */}
          {active.id === "salsas" && (
            <a
              href="#salsas"
              className="group mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-dashed border-brand-orange/40 bg-brand-orange/5 p-5 text-center transition-colors hover:bg-brand-orange/10 sm:flex-row sm:text-left"
            >
              <span className="flex items-center gap-4">
                <Truck className="hidden h-10 w-10 shrink-0 text-brand-orange sm:block" aria-hidden="true" />
                <span>
                  <span className="block font-display text-2xl uppercase tracking-wide text-white">Frascos de 8 y 16 oz con envío a todo EE. UU.</span>
                  <span className="text-sm text-brand-muted">La receta original de 1994 para tu casa. Cotiza el envío en segundos.</span>
                </span>
              </span>
              <span className="inline-flex items-center gap-2 font-bold uppercase tracking-wide text-brand-orange">
                Ver tienda de salsas <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </a>
          )}
        </div>

        {/* Resumen rápido del carrito */}
        {hydrated && totals.itemCount > 0 && (
          <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-brand-orange/40 bg-brand-orange/5 p-5 sm:flex-row">
            <p className="text-center text-brand-muted sm:text-left">
              <strong className="text-white">{totals.itemCount} {totals.itemCount === 1 ? "producto" : "productos"}</strong> en tu carrito ·{" "}
              <span className="font-bold text-brand-orange">{formatPrice(totals.total)}</span>
              <span className="text-xs"> (incluye {(shop.taxRate * 100).toFixed(1)}% de impuesto)</span>
            </p>
            <button
              type="button"
              onClick={openCart}
              className="inline-flex h-12 items-center justify-center rounded-full bg-brand-orange px-6 font-bold uppercase tracking-wide text-black hover:bg-brand-orange-dark"
            >
              Ver carrito y confirmar
            </button>
          </div>
        )}
      </div>

      {customizing && <ProductModal key={customizing.id} item={customizing} onClose={() => setCustomizing(null)} />}
    </section>
  );
}

