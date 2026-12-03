import type { Location } from "@/types";

/** Une clases condicionales sin dependencias externas. */
export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export const formatPrice = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

export const fullAddress = (l: Location) =>
  `${l.address.street}, ${l.address.city}, ${l.address.state} ${l.address.zip}`;

export const mapsDirectionsUrl = (l: Location) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(fullAddress(l))}`;

export const mapsEmbedUrl = (l: Location) =>
  `https://maps.google.com/maps?q=${encodeURIComponent(fullAddress(l))}&z=15&output=embed`;

/** Formatea mientras se escribe: 5512211788 → (551) 221-1788 */
export function formatPhone(value: string) {
  const d = value.replace(/\D/g, "").slice(0, 11);
  const n = d.length === 11 && d.startsWith("1") ? d.slice(1) : d.slice(0, 10);
  if (n.length < 4) return n;
  if (n.length < 7) return `(${n.slice(0, 3)}) ${n.slice(3)}`;
  return `(${n.slice(0, 3)}) ${n.slice(3, 6)}-${n.slice(6)}`;
}
