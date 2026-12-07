"use client";

import { LANGS } from "@/lib/i18n";
import { useLanguage } from "@/i18n/LanguageContext";
import { cn } from "@/lib/utils";

/** Selector ES | EN (cambia todo el sitio al instante) */
export default function LanguageSwitcher({ className, size = "sm" }: { className?: string; size?: "sm" | "lg" }) {
  const { lang, setLang, t } = useLanguage();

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
        return (
          <button
            key={l.code}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={l.name}
            lang={l.code}
            onClick={() => setLang(l.code)}
            className={cn(
              "relative z-10 grid h-full place-items-center rounded-full font-bold tracking-wider transition-colors",
              size === "lg" ? "w-14 text-sm" : "w-9 text-xs",
              on ? "text-black" : "text-brand-muted hover:text-white",
            )}
          >
            {l.label}
          </button>
        );
      })}
    </div>
  );
}
