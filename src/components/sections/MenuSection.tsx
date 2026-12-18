"use client";

import { useState } from "react";
import {
  ArrowRight,
  Beef,
  Check,
  Crown,
  CupSoda,
  Droplets,
  Flame,
  Info,
  Package,
  Plus,
  Salad,
  Sandwich,
  SlidersHorizontal,
  Sparkles,
  Truck,
  Utensils,
} from "lucide-react";
import type { MenuCategory, MenuItem, MenuTag } from "@/types";
import { menu, menuNote, shippingConfig, shop } from "@/data/restaurant";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/i18n/LanguageContext";
import SectionHeading from "@/components/ui/SectionHeading";
import ImagePlaceholder from "@/components/ui/ImagePlaceholder";
import { SealMark } from "@/components/ui/Logo";
import ProductModal from "@/components/cart/ProductModal";
import { focusClass, photoFor, sectionPhotos } from "@/data/images";
import { cn, formatPrice } from "@/lib/utils";

const icons: Record<MenuCategory["icon"], typeof Flame> = {
  sandwich: Sandwich,
  flame: Flame,
  droplets: Droplets,
  "cup-soda": CupSoda,
  utensils: Utensils,
  beef: Beef,
  package: Package,
  crown: Crown,
  salad: Salad,
  sparkles: Sparkles,
  plus: Plus,
};

const tagStyles: Record<MenuTag, string> = {
  Popular: "bg-brand-red text-white",
  "Original Recipe": "bg-brand-orange text-black",
  Picante: "bg-red-950 text-red-300 border border-red-800",
  Nuevo: "bg-white text-black",
  Vegetariano: "bg-emerald-900 text-emerald-200",
  "Para compartir": "bg-amber-300 text-black",
  Combo: "bg-brand-co-blue text-brand-co-yellow",
  Gourmet: "bg-gradient-to-r from-amber-200 to-brand-orange-light text-black",
};

/** true si el producto requiere elegir algo antes de agregar (ej. tamaño) */
const needsChoice = (item: MenuItem) =>
  (item.optionGroups ?? []).some((g) => g.type === "single" && g.required && g.options.length > 1);

function ProductCard({ item, onCustomize }: { item: MenuItem; onCustomize: (item: MenuItem) => void }) {
  const { addItem } = useCart();
  const { t, tr } = useLanguage();
  const [justAdded, setJustAdded] = useState(false);
  const soldOut = item.available === false;
  const hasOptions = (item.optionGroups?.length ?? 0) > 0;
  const name = tr(item.name);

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
        "group flex gap-4 rounded-2xl border border-white/10 bg-brand-surface/90 p-4 backdrop-blur-sm transition-colors hover:border-brand-orange/50 sm:p-5",
        soldOut && "opacity-60",
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        {item.tags && item.tags.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {item.tags.map((tag) => (
              <span key={tag} className={cn("rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider", tagStyles[tag])}>
                {t.tags[tag]}
              </span>
            ))}
          </div>
        )}
        <h3 className="font-display text-2xl uppercase leading-tight tracking-wide sm:text-[1.7rem]">{name}</h3>
        {item.size && <p className="mt-0.5 text-xs font-bold uppercase tracking-widest text-brand-orange">{tr(item.size)}</p>}
        <p className="mt-1 line-clamp-4 flex-1 text-sm leading-relaxed text-brand-muted">{tr(item.description)}</p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-auto font-display text-2xl text-brand-orange">
            {needsChoice(item) && <span className="mr-1 font-sans text-[10px] font-bold uppercase tracking-wider text-brand-muted">{t.common.from}</span>}
            {formatPrice(item.price)}
          </span>

          {hasOptions && !needsChoice(item) && !soldOut && (
            <button
              type="button"
              onClick={() => onCustomize(item)}
              aria-label={t.menu.customize(name)}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/15 px-3 text-xs font-bold uppercase tracking-wide text-brand-muted transition-colors hover:border-brand-orange hover:text-brand-orange"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden min-[400px]:inline">{t.menu.tunea}</span>
            </button>
          )}

          <button
            type="button"
            onClick={quickAdd}
            disabled={soldOut}
            aria-label={soldOut ? t.menu.soldOutItem(name) : t.menu.addToCart(name)}
            className={cn(
              "inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-xs font-bold uppercase tracking-wide transition-all active:scale-95 disabled:cursor-not-allowed",
              justAdded ? "bg-emerald-500 text-black" : "bg-brand-orange text-black hover:bg-brand-orange-dark disabled:bg-white/10 disabled:text-white/40",
            )}
          >
            {soldOut ? (
              t.common.soldOut
            ) : justAdded ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" /> {t.common.done}
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" /> {needsChoice(item) ? t.menu.choose : t.menu.add}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Foto desde src/data/images.ts (o item.image); si no hay, se muestra el placeholder */}
      <ImagePlaceholder
        src={photoFor(item.id)?.src ?? item.image}
        alt={name}
        label={t.common.photo}
        className={cn("aspect-square w-24 shrink-0 self-start rounded-xl sm:w-28", focusClass[photoFor(item.id)?.focus ?? "center"])}
        sizes="112px"
      />
    </article>
  );
}

export default function MenuSection() {
  const [activeId, setActiveId] = useState(menu[0].id);
  const [customizing, setCustomizing] = useState<MenuItem | null>(null);
  const { totals, openCart, hydrated } = useCart();
  const { t, tr } = useLanguage();
  const active = menu.find((c) => c.id === activeId) ?? menu[0];

  return (
    <section id="menu" className="section relative overflow-hidden border-y border-white/5 bg-brand-surface/40">
      {/* Marca de agua: el sello de Donde Jeank girando muy lento (como en el menú impreso) */}
      <div className="pointer-events-none absolute left-1/2 top-40 w-[44rem] max-w-[140vw] -translate-x-1/2 opacity-[0.045]" aria-hidden="true">
        <SealMark animate="spin" className="w-full" sizes="704px" />
      </div>

      <div className="container relative">
        <SectionHeading
          eyebrow={t.menu.eyebrow}
          title={<>{t.menu.title} <span className="text-gradient-fire">{t.menu.titleHighlight}</span> {t.menu.titleEnd}</>}
          description={t.menu.description}
        />

        {/* Nota del menú + ENVÍO DE SALSAS A TODO EE. UU.
            Todo el recuadro es un enlace a la tienda de salsas (#salsas).
            Las tarifas salen de shippingConfig.zones (src/data/restaurant.ts):
            si cambian allá, este texto se actualiza solo. */}
        <a
          href="#salsas"
          aria-label={`${t.menu.shipLine} ${t.menu.shipLineNote} — ${t.menu.seeSauces}`}
          className="group mx-auto mb-10 flex max-w-3xl flex-col overflow-hidden rounded-2xl border-2 border-brand-orange/60 bg-brand-black/80 text-left shadow-[0_0_40px_-12px_rgba(255,85,0,0.45)] transition-colors hover:border-brand-orange sm:flex-row"
        >
          {/* Miniatura de las bolsas de salsa */}
          <div className="relative h-44 w-full shrink-0 border-b-2 border-brand-orange/40 sm:h-auto sm:w-40 sm:border-b-0 sm:border-r-2">
            <ImagePlaceholder
              src={sectionPhotos.saucesDuo?.src}
              alt={t.menu.saucesThumbAlt}
              label={t.menu.saucesThumbAlt}
              className={cn("absolute inset-0 h-full w-full rounded-none", focusClass.low)}
              sizes="(min-width: 640px) 160px, 100vw"
            />
            <span className="absolute left-2 top-2 rounded-full bg-brand-orange px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-black shadow-lg">
              {t.menu.shipBadge}
            </span>
          </div>

          <div className="flex flex-1 flex-col gap-3 px-5 py-4">
            {/* Línea clara para clientes de otros estados (NY, NJ, TX…) */}
            <span className="flex items-start gap-2.5">
              <Truck className="mt-0.5 h-6 w-6 shrink-0 text-brand-orange" aria-hidden="true" />
              <span>
                <strong className="block font-display text-xl uppercase leading-tight tracking-wide text-white sm:text-2xl">
                  {t.menu.shipLine}
                </strong>
                <span className="text-sm font-semibold text-brand-orange">{t.menu.shipLineNote}</span>
              </span>
            </span>

            {/* Tarifas fijas por zona */}
            <span className="flex flex-wrap gap-2">
              {shippingConfig.zones.map((z) => (
                <span key={z.zone} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-bold text-white">
                  {tr(z.label)}: <span className="tabular-nums text-brand-orange">{formatPrice(z.fee)}</span>
                </span>
              ))}
              <span className="self-center text-xs text-brand-muted">{t.menu.shipFlatRate}</span>
            </span>

            {/* Nota original: todo lleva piña y tártara */}
            <span className="flex gap-2 text-sm text-brand-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
              <span>
                <strong className="font-bold uppercase tracking-wide text-brand-orange">{t.menu.noteTitle}: </strong>
                {tr(menuNote)}
              </span>
            </span>

            {/* CTA bien visible (todo el recuadro es clickeable) */}
            <span className="inline-flex h-11 items-center justify-center gap-2 self-stretch rounded-full bg-brand-orange px-6 text-sm font-extrabold uppercase tracking-wider text-black transition-colors group-hover:bg-brand-orange-dark sm:self-start">
              {t.menu.seeSauces} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </div>
        </a>

        {/* Tabs de categorías — scroll horizontal en móvil */}
        {/* Móvil: una fila que se desliza · Escritorio: todas visibles en 2 filas centradas */}
        <div className="-mx-5 mb-10 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0 lg:overflow-visible [&::-webkit-scrollbar]:hidden">
          <div
            role="tablist"
            aria-label={t.menu.categories}
            className="mx-auto flex w-max gap-2 rounded-full border border-white/10 bg-brand-black p-1.5 lg:w-auto lg:max-w-4xl lg:flex-wrap lg:justify-center lg:rounded-[2rem]"
          >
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
                  {tr(cat.name)}
                </button>
              );
            })}
          </div>
        </div>

        <div role="tabpanel" id={`panel-${active.id}`} aria-labelledby={`tab-${active.id}`}>
          {active.description && <p className="mb-6 text-center text-brand-muted">{tr(active.description)}</p>}
          <div className="grid gap-4 md:grid-cols-2 lg:gap-5">
            {active.items.map((item) => (
              <ProductCard key={item.id} item={item} onCustomize={setCustomizing} />
            ))}
          </div>
        </div>

        {/* Enlace a la tienda de salsas */}
        <a
          href="#salsas"
          className="group mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-dashed border-brand-orange/40 bg-brand-orange/5 p-5 text-center transition-colors hover:bg-brand-orange/10 sm:flex-row sm:text-left"
        >
          <span className="flex items-center gap-4">
            <Truck className="hidden h-10 w-10 shrink-0 text-brand-orange sm:block" aria-hidden="true" />
            <span>
              <span className="block font-display text-2xl uppercase tracking-wide text-white">{t.menu.saucesLink}</span>
              <span className="text-sm text-brand-muted">{t.menu.saucesLinkSub}</span>
            </span>
          </span>
          <span className="inline-flex items-center gap-2 font-bold uppercase tracking-wide text-brand-orange">
            {t.menu.seeSauces} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </a>

        {/* Resumen rápido del carrito */}
        {hydrated && totals.itemCount > 0 && (
          <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-brand-orange/40 bg-brand-black/70 p-5 sm:flex-row">
            <p className="text-center text-brand-muted sm:text-left">
              <strong className="text-white">{t.menu.inCart(totals.itemCount)}</strong> ·{" "}
              <span className="font-bold text-brand-orange">{formatPrice(totals.total)}</span>
              <span className="text-xs"> {t.menu.includesTax((shop.taxRate * 100).toFixed(1))}</span>
            </p>
            <button
              type="button"
              onClick={openCart}
              className="inline-flex h-12 items-center justify-center rounded-full bg-brand-orange px-6 font-bold uppercase tracking-wide text-black hover:bg-brand-orange-dark"
            >
              {t.menu.viewCart}
            </button>
          </div>
        )}
      </div>

      {customizing && <ProductModal key={customizing.id} item={customizing} onClose={() => setCustomizing(null)} />}
    </section>
  );
}
