"use client";

import { useState } from "react";
import { CupSoda, Droplets, Flame, Sandwich, ShoppingBag, Utensils } from "lucide-react";
import type { MenuCategory, MenuItem, MenuTag } from "@/types";
import { deliveryPlatforms, menu } from "@/data/restaurant";
import SectionHeading from "@/components/ui/SectionHeading";
import ButtonLink from "@/components/ui/Button";
import { cn, formatPrice } from "@/lib/utils";

const icons: Record<MenuCategory["icon"], typeof Flame> = {
  sandwich: Sandwich,
  flame: Flame,
  droplets: Droplets,
  "cup-soda": CupSoda,
  utensils: Utensils,
};

const tagStyles: Record<MenuTag, string> = {
  Popular: "bg-brand-red text-white",
  "Original Recipe": "bg-brand-orange text-black",
  Picante: "bg-red-950 text-red-300 border border-red-800",
  Nuevo: "bg-white text-black",
  Vegetariano: "bg-emerald-900 text-emerald-200",
};

function MenuCard({ item }: { item: MenuItem }) {
  return (
    <article className="group relative flex flex-col rounded-2xl border border-white/10 bg-brand-surface p-5 transition-colors hover:border-brand-orange/50 sm:p-6">
      <div className="mb-3 flex flex-wrap gap-1.5">
        {item.tags?.map((tag) => (
          <span key={tag} className={cn("rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider", tagStyles[tag])}>
            {tag}
          </span>
        ))}
      </div>
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-display text-2xl uppercase leading-tight tracking-wide sm:text-3xl">{item.name}</h3>
        <span className="shrink-0 font-display text-2xl text-brand-orange sm:text-3xl">{formatPrice(item.price)}</span>
      </div>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-brand-muted">{item.description}</p>
      {item.size && <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-white/40">{item.size}</p>}
    </article>
  );
}

export default function MenuSection() {
  const [activeId, setActiveId] = useState(menu[0].id);
  const active = menu.find((c) => c.id === activeId) ?? menu[0];
  const isSauces = active.id === "salsas";

  return (
    <section id="menu" className="section relative border-y border-white/5 bg-brand-surface/40">
      <div className="container">
        <SectionHeading
          eyebrow="Menú"
          title={<>Sabor <span className="text-gradient-fire">original</span> desde 1994</>}
          description="Precios en USD. Pueden variar en apps de delivery."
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
          <div className="grid gap-4 sm:grid-cols-2 lg:gap-5">
            {active.items.map((item) => (
              <MenuCard key={item.id} item={item} />
            ))}
          </div>

          {/* Teaser Fase 2: tienda de salsas */}
          {isSauces && (
            <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-dashed border-brand-orange/40 bg-brand-orange/5 p-6 text-center sm:flex-row sm:text-left">
              <div className="flex items-center gap-4">
                <ShoppingBag className="hidden h-10 w-10 shrink-0 text-brand-orange sm:block" aria-hidden="true" />
                <div>
                  <p className="font-display text-2xl uppercase tracking-wide">Muy pronto: salsas en frasco</p>
                  <p className="text-sm text-brand-muted">Lleva la Tártara y la de Piña a tu casa. Únete al Club Jeank y entérate primero.</p>
                </div>
              </div>
              <ButtonLink href="#club" size="sm">Avísame</ButtonLink>
            </div>
          )}
        </div>

        <div className="mt-12 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          {deliveryPlatforms.map((p) => (
            <ButtonLink key={p.id} href={p.url} external variant="outline">
              Pedir en {p.name}
            </ButtonLink>
          ))}
        </div>
      </div>
    </section>
  );
}
