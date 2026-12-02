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
