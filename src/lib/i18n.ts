/* ============================================================
 * Idiomas del sitio (sin React: lo usan servidor y navegador)
 * ============================================================ */

export type Lang = "es" | "en";

export const LANGS: { code: Lang; label: string; name: string }[] = [
  { code: "es", label: "ES", name: "Español" },
  { code: "en", label: "EN", name: "English" },
];

/** Texto traducible: un string (igual en ambos idiomas) o { es, en } */
export type Text = string | { es: string; en: string };

/** Devuelve el texto en el idioma pedido (si falta, usa español) */
export function tx(text: Text | undefined, lang: Lang): string {
  if (text === undefined) return "";
  if (typeof text === "string") return text;
  return text[lang] || text.es;
}

/** Atajo para escribir textos bilingües en los datos */
export const t2 = (es: string, en: string): Text => ({ es, en });
