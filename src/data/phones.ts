/* ============================================================
 * 📞 TELÉFONOS OFICIALES DE LAS SEDES — BLOQUEADOS
 * ------------------------------------------------------------
 * Fuente única para los teléfonos de cada sede (tarjetas de
 * ubicación, footer y datos para Google). NO usar números de
 * ejemplo. Si algún día cambian, se editan SOLO aquí.
 *
 *   Sede Local OBT (local, fast food, deliveries y WhatsApp) · 12531 S Orange Blossom Trail, Orlando, FL 32837
 *     → se muestra 908-590-2303 · enlace tel:+19085902303 · WhatsApp wa.me/19085902303
 *   Food Truck Goldenrod · 4725 Old Goldenrod Rd, Orlando, FL 32822
 *     → se muestra 551-221-1788 · enlace tel:+15512211788 (SOLO food truck)
 * ============================================================ */

export interface SitePhone {
  /** Tal como se muestra en pantalla */
  display: string;
  /** Enlace para llamar */
  href: `tel:+1${string}`;
}

export const locationPhones = {
  obt: { display: "908-590-2303", href: "tel:+19085902303" },
  goldenrod: { display: "551-221-1788", href: "tel:+15512211788" },
} as const satisfies Record<string, SitePhone>;

/**
 * Teléfono de una sede por su id ("obt" | "goldenrod").
 * Si llega un id nuevo, arma el enlace con el número que traiga la sede.
 */
export function phoneForLocation(id: string, fallback = ""): SitePhone {
  const locked = (locationPhones as Record<string, SitePhone>)[id];
  if (locked) return locked;
  const digits = fallback.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return { display: fallback, href: `tel:+1${digits}` };
}
