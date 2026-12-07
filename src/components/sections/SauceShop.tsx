"use client";

import { useState } from "react";
import { Check, Plus, Snowflake, Truck } from "lucide-react";
import type { MenuItem, MenuTag } from "@/types";
import { sauceShop, shippingConfig } from "@/data/restaurant";
import { defaultOptionIds, priceLine } from "@/lib/cart";
import { cn, formatPrice } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import SectionHeading from "@/components/ui/SectionHeading";
import ImagePlaceholder from "@/components/ui/ImagePlaceholder";
import ShippingCalculator from "@/components/cart/ShippingCalculator";
import { useLanguage } from "@/i18n/LanguageContext";
import { SealMark } from "@/components/ui/Logo";
import { focusClass, photoFor, sectionPhotos } from "@/data/images";

const tagStyles: Partial<Record<MenuTag, string>> = {
  Popular: "bg-brand-red text-white",
  "Original Recipe": "bg-brand-orange text-black",
  Nuevo: "bg-white text-black",
};

/* ------------------------------------------------------------
 * Tarjeta de salsa: foto, presentación (frasco 12 oz) y agregar.
 * Si algún día hay más de una presentación, aparece el selector automáticamente.
 * ---------------------------------------------------------- */
function SauceCard({ item }: { item: MenuItem }) {
  const { addItem } = useCart();
  const { t, tr } = useLanguage();
  const name = tr(item.name);
  const photo = photoFor(item.id);
  const sizeGroup = item.optionGroups?.find((g) => g.id === "size");
  const [optionIds, setOptionIds] = useState<string[]>(() => defaultOptionIds(item));
  const [added, setAdded] = useState(false);
  const unitPrice = priceLine({ key: "preview", itemId: item.id, optionIds, quantity: 1, notes: "" })?.unitPrice ?? item.price;

  const add = () => {
    const res = addItem(item.id, optionIds);
    if (res.ok) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1200);
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-brand-surface transition-colors hover:border-brand-orange/50">
      <div className="relative">
        {/* Foto real desde src/data/images.ts (o item.image); si no hay, se muestra el placeholder.
            Con foto la tarjeta es más alta (4:5) para que se vea el empaque completo. */}
        <ImagePlaceholder
          src={photo?.src ?? item.image}
          alt={photo?.alt ? tr(photo.alt) : `${name} — Donde Jeank`}
          label={t.sauces.photoProduct(name)}
          className={cn("rounded-none", photo ? cn("aspect-[4/5]", focusClass[photo.focus ?? "center"]) : "aspect-[4/3]")}
          sizes="(min-width: 640px) 384px, 100vw"
        />
        {item.tags && item.tags.length > 0 && (
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {item.tags.map((tag) => (
              <span key={tag} className={cn("rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider", tagStyles[tag] ?? "bg-white text-black")}>
                {t.tags[tag]}
              </span>
            ))}
          </div>
        )}
        {item.requiresCold && (
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-sky-300 backdrop-blur">
            <Snowflake className="h-3 w-3" aria-hidden="true" /> {t.sauces.cold}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-3xl uppercase leading-none tracking-wide">{name}</h3>
          <span className="shrink-0 font-display text-3xl leading-none text-brand-orange">{formatPrice(unitPrice)}</span>
        </div>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-brand-muted">{tr(item.description)}</p>

        {sizeGroup && sizeGroup.options.length === 1 && (
          <p className="mt-4 inline-flex h-11 items-center justify-center rounded-xl border border-brand-orange/40 bg-brand-orange/10 text-sm font-bold text-white">
            {tr(sizeGroup.options[0].name)}
          </p>
        )}

        {sizeGroup && sizeGroup.options.length > 1 && (
          <div role="radiogroup" aria-label={t.sauces.size(name)} className="mt-4 grid grid-cols-2 gap-2">
            {sizeGroup.options.map((opt) => {
              const ref = `${sizeGroup.id}:${opt.id}`;
              const on = optionIds.includes(ref);
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setOptionIds((prev) => [...prev.filter((id) => !id.startsWith(`${sizeGroup.id}:`)), ref])}
                  className={cn(
                    "h-11 rounded-xl border text-sm font-bold transition-colors",
                    on ? "border-brand-orange bg-brand-orange/10 text-white" : "border-white/10 text-brand-muted hover:border-white/30",
                  )}
                >
                  {tr(opt.name).replace(/^Frasco |jar$/g, "").trim()}
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={add}
          disabled={item.available === false}
          aria-label={t.menu.addToCart(name)}
          className={cn(
            "mt-4 inline-flex h-12 items-center justify-center gap-2 rounded-full font-bold uppercase tracking-wide transition-all active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40",
            added ? "bg-emerald-500 text-black" : "bg-brand-orange text-black hover:bg-brand-orange-dark",
          )}
        >
          {item.available === false ? (
            t.common.soldOut
          ) : added ? (
            <>
              <Check className="h-5 w-5" aria-hidden="true" /> {t.common.added}
            </>
          ) : (
            <>
              <Plus className="h-5 w-5" aria-hidden="true" /> {t.sauces.addToCart}
            </>
          )}
        </button>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------
 * Sección
 * ---------------------------------------------------------- */
export default function SauceShop() {
  const { t, tr } = useLanguage();
  return (
    <section id="salsas" className="section relative overflow-hidden">
      <div className="pointer-events-none absolute -left-32 top-24 h-96 w-96 rounded-full bg-brand-orange/15 blur-[120px]" aria-hidden="true" />

      <div className="container relative">
        <SectionHeading
          eyebrow={t.sauces.eyebrow}
          title={<>{tr(sauceShop.title)} <span className="text-gradient-fire">{tr(sauceShop.titleHighlight)}</span></>}
          description={tr(sauceShop.subtitle)}
        />

        {/* Historia */}
        <div className="mb-16 grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div className="relative">
            {/* Foto conjunta de las dos salsas (src/data/images.ts → sectionPhotos.saucesDuo) */}
            <ImagePlaceholder
              src={sectionPhotos.saucesDuo?.src ?? sauceShop.storyImage}
              label={t.sauces.photoStory}
              alt={sectionPhotos.saucesDuo?.alt ? tr(sectionPhotos.saucesDuo.alt) : t.sauces.photoAlt}
              className={cn("aspect-[4/3] border border-white/10 lg:aspect-square", focusClass[sectionPhotos.saucesDuo?.focus ?? "center"])}
              sizes="(min-width: 1024px) 40vw, 100vw"
            />
            <div className="absolute -bottom-5 right-4 rotate-[-3deg] rounded-xl bg-white px-4 py-3 text-black shadow-2xl">
              <p className="font-display text-3xl leading-none">{t.sauces.stickerTitle}</p>
              <p className="text-[10px] font-bold uppercase tracking-widest text-brand-orange-dark">{t.sauces.stickerSub}</p>
            </div>
            {/* Sello oficial como "estampilla" del frasco */}
            <div className="absolute -left-3 -top-5 w-24 rounded-full bg-brand-black/85 p-1 shadow-2xl ring-2 ring-brand-orange/60 sm:w-28">
              <SealMark animate="sway" className="w-full" sizes="112px" />
            </div>
          </div>

          <div>
            <div className="space-y-4 text-lg leading-relaxed text-brand-muted">
              {sauceShop.story.map((p, i) => (
                <p key={i} className={i === sauceShop.story.length - 1 ? "font-semibold text-white" : undefined}>
                  {tr(p)}
                </p>
              ))}
            </div>
            <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
              {sauceShop.highlights.map((h) => (
                <div key={h.value}>
                  <dt className="sr-only">{tr(h.label)}</dt>
                  <dd className="font-display text-4xl text-brand-orange sm:text-5xl">{h.value}</dd>
                  <dd className="mt-1 text-xs font-semibold uppercase tracking-wider text-brand-muted">{tr(h.label)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Catálogo */}
        <div className="mx-auto grid max-w-3xl gap-5 sm:grid-cols-2">
          {sauceShop.products.map((item) => (
            <SauceCard key={item.id} item={item} />
          ))}
        </div>

        {/* Info de envío + cotizador */}
        <div className="mt-14 grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <div className="space-y-5">
            <h3 className="font-display text-4xl uppercase leading-none tracking-wide sm:text-5xl">
              {t.sauces.shipTitle} <span className="text-gradient-fire">{t.sauces.shipTitleHighlight}</span>
            </h3>
            <ul className="space-y-4 text-brand-muted">
              <li className="flex gap-3">
                <Truck className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange" aria-hidden="true" />
                <span>{t.sauces.ship50}</span>
              </li>
              <li className="flex gap-3">
                <Snowflake className="mt-0.5 h-5 w-5 shrink-0 text-sky-300" aria-hidden="true" />
                <span>{t.sauces.shipCold}</span>
              </li>
              {shippingConfig.freeShippingThreshold !== null && (
                <li className="flex gap-3">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>
                    <strong className="text-white">{t.sauces.shipFreeStrong}</strong> {t.sauces.shipFree(formatPrice(shippingConfig.freeShippingThreshold))}
                  </span>
                </li>
              )}
            </ul>
            <p className="text-sm text-white/40">{t.sauces.localNote}</p>
          </div>

          <ShippingCalculator variant="full" idPrefix="sauce-ship" />
        </div>
      </div>
    </section>
  );
}
