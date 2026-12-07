"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { LANGS } from "@/lib/i18n";
import { useLanguage } from "@/i18n/LanguageContext";
import { FlagCO, FlagUS } from "@/components/icons/Flags";
import { cn } from "@/lib/utils";

/** Bandera de cada idioma: Español → Colombia · English → Estados Unidos */
const FLAGS: Record<Lang, { Flag: typeof FlagCO; country: string }> = {
  es: { Flag: FlagCO, country: "Colombia" },
  en: { Flag: FlagUS, country: "United States" },
};

/**
 * Selector ES | EN (cambia todo el sitio al instante).
 * - Mouse: al pasar sobre ES aparece la bandera de Colombia; sobre EN, la de EE. UU.
 *   (solo en dispositivos con hover real, para que en táctiles no quede "pegada").
 * - Teclado: la bandera aparece con el foco.
 * - Táctil: al tocar, la bandera aparece un instante como confirmación.
 */
export default function LanguageSwitcher({ className, size = "sm" }: { className?: string; size?: "sm" | "lg" }) {
  const { lang, setLang, t } = useLanguage();
  const [flash, setFlash] = useState<Lang | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const choose = (code: Lang) => {
    setLang(code);
    setFlash(code);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setFlash(null), 900);
  };

  return (
    <div
      role="radiogroup"
      aria-label={t.nav.language}
      className={cn(
        "relative inline-flex shrink-0 items-center rounded-full border border-white/15 bg-brand-black/60 p-0.5",
        size === "lg" ? "h-12" : "h-9",
        className,
      )}
    >
      {/* Pastilla que se desliza bajo el idioma activo */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-0.5 bottom-0.5 w-[calc(50%-2px)] rounded-full bg-brand-orange transition-transform duration-300 ease-out",
          lang === "en" ? "translate-x-full" : "translate-x-0",
        )}
      />
      {LANGS.map((l) => {
        const on = l.code === lang;
        const { Flag, country } = FLAGS[l.code];
        const flashing = flash === l.code;
        return (
          <button
            key={l.code}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={`${l.name} (${country})`}
            title={`${l.name} · ${country}`}
            lang={l.code}
            onClick={() => choose(l.code)}
            className={cn(
              "group relative z-10 grid h-full touch-manipulation place-items-center rounded-full font-bold tracking-wider outline-none transition-colors",
              size === "lg" ? "w-14 text-sm" : "w-9 text-xs",
              on ? "text-black" : "text-brand-muted hover:text-white",
            )}
          >
            {/* Bandera: aparece con hover (mouse), foco (teclado) o al tocar (táctil) */}
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-[3px] overflow-hidden rounded-full opacity-0 shadow-md transition-all duration-200 ease-out",
                "scale-50 [@media(hover:hover)]:group-hover:scale-100 [@media(hover:hover)]:group-hover:opacity-100",
                "group-focus-visible:scale-100 group-focus-visible:opacity-100",
                on ? "ring-2 ring-brand-orange" : "ring-1 ring-white/40",
                flashing && "scale-100 opacity-100",
              )}
            >
              <Flag className="h-full w-full" />
            </span>
            {/* Texto ES / EN: se desvanece mientras se ve la bandera */}
            <span
              className={cn(
                "relative transition-opacity duration-200 [@media(hover:hover)]:group-hover:opacity-0 group-focus-visible:opacity-0",
                flashing && "opacity-0",
              )}
            >
              {l.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
