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

const tagStyles: Partial<Record<MenuTag, string>> = {
  Popular: "bg-brand-red text-white",
  "Original Recipe": "bg-brand-orange text-black",
  Nuevo: "bg-white text-black",
};

/* ------------------------------------------------------------
 * Tarjeta de salsa: foto, presentación (8 / 16 oz) y agregar
 * ---------------------------------------------------------- */
function SauceCard({ item }: { item: MenuItem }) {
  const { addItem } = useCart();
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
        {/* Foto: si `item.image` no existe se muestra el placeholder */}
        <ImagePlaceholder
          src={item.image}
          alt={`${item.name} — frasco Donde Jeank`}
          label={`Foto · ${item.name}`}
          className="aspect-[4/3] rounded-none"
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
        />
        {item.tags && item.tags.length > 0 && (
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {item.tags.map((tag) => (
              <span key={tag} className={cn("rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider", tagStyles[tag] ?? "bg-white text-black")}>
                {tag}
              </span>
            ))}
          </div>
        )}
        {item.requiresCold && (
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-sky-300 backdrop-blur">
            <Snowflake className="h-3 w-3" aria-hidden="true" /> Envío en frío
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-3xl uppercase leading-none tracking-wide">{item.name}</h3>
          <span className="shrink-0 font-display text-3xl leading-none text-brand-orange">{formatPrice(unitPrice)}</span>
        </div>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-brand-muted">{item.description}</p>

        {sizeGroup && (
          <div role="radiogroup" aria-label={`Presentación de ${item.name}`} className="mt-4 grid grid-cols-2 gap-2">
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
                  {opt.name.replace("Frasco ", "")}
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={add}
          disabled={item.available === false}
          aria-label={`Agregar ${item.name} al carrito`}
          className={cn(
            "mt-4 inline-flex h-12 items-center justify-center gap-2 rounded-full font-bold uppercase tracking-wide transition-all active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40",
            added ? "bg-emerald-500 text-black" : "bg-brand-orange text-black hover:bg-brand-orange-dark",
          )}
        >
          {item.available === false ? (
            "Agotado"
          ) : added ? (
            <>
              <Check className="h-5 w-5" aria-hidden="true" /> Agregado
            </>
          ) : (
            <>
              <Plus className="h-5 w-5" aria-hidden="true" /> Agregar al carrito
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
  return (
    <section id="salsas" className="section relative overflow-hidden">
      <div className="pointer-events-none absolute -left-32 top-24 h-96 w-96 rounded-full bg-brand-orange/15 blur-[120px]" aria-hidden="true" />

      <div className="container relative">
        <SectionHeading
          eyebrow="Salsas de la casa · Envío a todo EE. UU."
          title={<>{sauceShop.title} <span className="text-gradient-fire">{sauceShop.titleHighlight}</span></>}
          description="La tártara y la de piña que nos hicieron famosos, ahora en frasco para tu casa."
        />

        {/* Historia */}
        <div className="mb-16 grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div className="relative">
            <ImagePlaceholder
              src={sauceShop.storyImage}
              label="Foto de los frascos de salsa"
              alt="Frascos de Salsa Tártara y Salsa de Piña Donde Jeank"
              className="aspect-[4/3] border border-white/10 lg:aspect-square"
              sizes="(min-width: 1024px) 40vw, 100vw"
            />
            <div className="absolute -bottom-5 right-4 rotate-[-3deg] rounded-xl bg-white px-4 py-3 text-black shadow-2xl">
              <p className="font-display text-3xl leading-none">RECETA 1994</p>
              <p className="text-[10px] font-bold uppercase tracking-widest text-brand-red">Hecha en Orlando, FL</p>
            </div>
          </div>

          <div>
            <div className="space-y-4 text-lg leading-relaxed text-brand-muted">
              {sauceShop.story.map((p, i) => (
                <p key={i} className={i === sauceShop.story.length - 1 ? "font-semibold text-white" : undefined}>
                  {p}
                </p>
              ))}
            </div>
            <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
              {sauceShop.highlights.map((h) => (
                <div key={h.label}>
                  <dt className="sr-only">{h.label}</dt>
                  <dd className="font-display text-4xl text-brand-orange sm:text-5xl">{h.value}</dd>
                  <dd className="mt-1 text-xs font-semibold uppercase tracking-wider text-brand-muted">{h.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Catálogo */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sauceShop.products.map((item) => (
            <SauceCard key={item.id} item={item} />
          ))}
        </div>

        {/* Info de envío + cotizador */}
        <div className="mt-14 grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <div className="space-y-5">
            <h3 className="font-display text-4xl uppercase leading-none tracking-wide sm:text-5xl">
              Del barrio <span className="text-gradient-fire">a tu puerta</span>
            </h3>
            <ul className="space-y-4 text-brand-muted">
              <li className="flex gap-3">
                <Truck className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange" aria-hidden="true" />
                <span>Enviamos a los 50 estados y Washington D. C. desde Orlando, FL.</span>
              </li>
              <li className="flex gap-3">
                <Snowflake className="mt-0.5 h-5 w-5 shrink-0 text-sky-300" aria-hidden="true" />
                <span>Las salsas cremosas viajan en caja térmica con gel refrigerante.</span>
              </li>
              {shippingConfig.freeShippingThreshold !== null && (
                <li className="flex gap-3">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>
                    <strong className="text-white">Envío gratis</strong> desde {formatPrice(shippingConfig.freeShippingThreshold)} en salsas (excepto Alaska y Hawái).
                  </span>
                </li>
              )}
            </ul>
            <p className="text-sm text-white/40">¿Estás en Orlando? También puedes recoger tus frascos en la sede o pedirlos con tu comida.</p>
          </div>

          <ShippingCalculator variant="full" idPrefix="sauce-ship" />
        </div>
      </div>
    </section>
  );
}
