"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { type Lang, type Text, tx } from "@/lib/i18n";
import { dictionaries, type Dictionary } from "./dictionary";

const STORAGE_KEY = "dj-lang";

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Textos de la interfaz en el idioma actual */
  t: Dictionary;
  /** Traduce un texto de los datos (menú, sedes, historia…) */
  tr: (text: Text | undefined) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

/**
 * Idioma del sitio. Por defecto Español; si el visitante elige English,
 * se recuerda en su navegador (localStorage) para la próxima visita.
 */
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("es");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "es") setLangState(saved);
    } catch {
      /* sin almacenamiento: se queda en español */
    }
  }, []);

  // <html lang="…"> correcto para lectores de pantalla y traductores automáticos
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* modo incógnito: solo esta visita */
    }
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({ lang, setLang, t: dictionaries[lang], tr: (text) => tx(text, lang) }),
    [lang, setLang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage debe usarse dentro de <LanguageProvider>");
  return ctx;
}
