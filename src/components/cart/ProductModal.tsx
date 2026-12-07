"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import type { MenuItem, MenuOptionGroup } from "@/types";
import { shop } from "@/data/restaurant";
import { defaultOptionIds, priceLine, validateOptions } from "@/lib/cart";
import { cn, formatPrice } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import ImagePlaceholder from "@/components/ui/ImagePlaceholder";
import QuantityStepper from "./QuantityStepper";
import { useLanguage } from "@/i18n/LanguageContext";
import { msg } from "@/lib/messages";
import { photoFor } from "@/data/images";

/**
 * Selector rápido de adiciones / salsas extra / tamaño + nota especial.
 * Bottom-sheet en móvil, modal centrado en escritorio.
 */
export default function ProductModal({ item, onClose }: { item: MenuItem; onClose: () => void }) {
  const { addItem } = useCart();
  const { t, tr, lang } = useLanguage();
  const name = tr(item.name);
  const [selected, setSelected] = useState<string[]>(() => defaultOptionIds(item));
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  // Cerrar con Escape + bloquear scroll del fondo
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const unitPrice = useMemo(() => {
    const priced = priceLine({ key: "preview", itemId: item.id, optionIds: selected, quantity: 1, notes: "" });
    return priced?.unitPrice ?? item.price;
  }, [item, selected]);

  const toggle = (group: MenuOptionGroup, optionId: string) => {
    const ref = `${group.id}:${optionId}`;
    setError("");
    setSelected((prev) => {
      const inGroup = prev.filter((id) => id.startsWith(`${group.id}:`));
      const others = prev.filter((id) => !id.startsWith(`${group.id}:`));
      if (group.type === "single") {
        if (inGroup.includes(ref)) return group.required ? prev : others;
        return [...others, ref];
      }
      if (inGroup.includes(ref)) return prev.filter((id) => id !== ref);
      if (group.max && inGroup.length >= group.max) {
        setError(msg(lang).maxOptions(group.max, tr(group.name)));
        return prev;
      }
      return [...prev, ref];
    });
  };

  const submit = () => {
    const valid = validateOptions(item, selected, lang);
    if (!valid.ok) return setError(valid.error);
    const res = addItem(item.id, valid.optionIds, quantity, notes);
    if (!res.ok) return setError(res.error);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="product-modal-title">
      <button type="button" aria-label={t.common.close} onClick={onClose} className="absolute inset-0 bg-black/75 backdrop-blur-sm" />

      <div className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-brand-surface shadow-2xl sm:rounded-3xl">
        {/* Encabezado */}
        <div className="flex items-start gap-4 border-b border-white/5 p-5">
          <ImagePlaceholder
            src={photoFor(item.id)?.src ?? item.image}
            alt={name}
            label={t.common.photo}
            className="aspect-square w-20 shrink-0 rounded-xl"
            sizes="80px"
          />
          <div className="min-w-0 flex-1">
            <h3 id="product-modal-title" className="font-display text-3xl uppercase leading-none tracking-wide">
              {name}
            </h3>
            {item.size && <p className="mt-0.5 text-xs font-bold uppercase tracking-widest text-brand-orange">{tr(item.size)}</p>}
            <p className="mt-1.5 text-sm text-brand-muted">{tr(item.description)}</p>
          </div>
          <button type="button" onClick={onClose} aria-label={t.common.close} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/5 text-white hover:bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Opciones */}
        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          {item.optionGroups?.map((group) => {
            const count = selected.filter((id) => id.startsWith(`${group.id}:`)).length;
            return (
              <fieldset key={group.id}>
                <legend className="mb-3 flex w-full items-center justify-between gap-2">
                  <span className="font-bold uppercase tracking-wide text-white">{tr(group.name)}</span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                    {group.type === "single"
                      ? group.required ? t.product.required : t.product.optionalOne
                      : `${t.product.optional}${group.max ? ` · ${count}/${group.max}` : ""}`}
                  </span>
                </legend>
                <div className="grid gap-2">
                  {group.options.map((opt) => {
                    const ref = `${group.id}:${opt.id}`;
                    const isOn = selected.includes(ref);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role={group.type === "single" ? "radio" : "checkbox"}
                        aria-checked={isOn}
                        onClick={() => toggle(group, opt.id)}
                        className={cn(
                          "flex min-h-[48px] items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left transition-colors",
                          isOn ? "border-brand-orange bg-brand-orange/10" : "border-white/10 bg-brand-black hover:border-white/25",
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <span
                            className={cn(
                              "grid h-5 w-5 shrink-0 place-items-center border-2 transition-colors",
                              group.type === "single" ? "rounded-full" : "rounded-md",
                              isOn ? "border-brand-orange bg-brand-orange text-black" : "border-white/30",
                            )}
                            aria-hidden="true"
                          >
                            {isOn && <Check className="h-3 w-3" strokeWidth={4} />}
                          </span>
                          <span className="text-sm font-semibold text-white">{tr(opt.name)}</span>
                        </span>
                        <span className="text-sm font-semibold text-brand-muted">{opt.price > 0 ? `+${formatPrice(opt.price)}` : t.product.included}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}

          <div>
            <label htmlFor="product-notes" className="mb-2 block font-bold uppercase tracking-wide text-white">
              {t.product.notes} <span className="text-xs font-semibold normal-case tracking-normal text-brand-muted">{t.product.optionalTag}</span>
            </label>
            <textarea
              id="product-notes"
              rows={2}
              maxLength={200}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.product.notesPlaceholder}
              className="w-full resize-none rounded-xl border border-white/10 bg-brand-black px-4 py-3 text-base text-white placeholder:text-white/30 focus:border-brand-orange focus:outline-none"
            />
          </div>
        </div>

        {/* Pie */}
        <div className="border-t border-white/5 bg-brand-black/60 p-5">
          {error && (
            <p className="mb-3 rounded-lg bg-brand-red/10 px-3 py-2 text-sm text-red-300" role="alert">
              {error}
            </p>
          )}
          <div className="flex items-center gap-3">
            <QuantityStepper
              value={quantity}
              max={shop.maxQuantityPerLine}
              onIncrement={() => setQuantity((q) => Math.min(q + 1, shop.maxQuantityPerLine))}
              onDecrement={() => setQuantity((q) => Math.max(1, q - 1))}
              label={name}
            />
            <button
              type="button"
              onClick={submit}
              className="inline-flex h-12 flex-1 items-center justify-between gap-2 rounded-full bg-brand-orange px-5 font-bold uppercase tracking-wide text-black transition-all hover:bg-brand-orange-dark active:scale-[0.98]"
            >
              <span>{t.product.add}</span>
              <span className="tabular-nums">{formatPrice(unitPrice * quantity)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
