/* ============================================================
 * Mensajes de validación (servidor + navegador) en ES / EN.
 * Las APIs reciben `lang` y responden en el idioma del cliente.
 * ============================================================ */

import type { Lang } from "@/lib/i18n";

const es = {
  invalidRequest: "Solicitud inválida.",
  chooseOne: (g: string) => `Elige solo una opción en "${g}".`,
  chooseRequired: (g: string) => `Elige una opción en "${g}".`,
  maxOptions: (n: number, g: string) => `Máximo ${n} opciones en "${g}".`,
  notFound: "Producto no encontrado.",
  soldOut: "Producto agotado.",
  name: "Escribe tu nombre.",
  phone: "Escribe un teléfono válido (10 dígitos).",
  email: "Escribe un correo válido (ej. tu@email.com).",
  address: "Escribe la dirección de entrega.",
  city: "Escribe la ciudad de envío.",
  state: "Elige el estado de envío.",
  zip: "Escribe un ZIP válido de 5 dígitos.",
  location: "Elige la sede donde recogerás tu pedido.",
  emptyCart: "Tu carrito está vacío.",
  tooManyLines: "El pedido tiene demasiados productos.",
  cartChanged: "Algún producto de tu carrito cambió o le falta una opción. Revisa tu carrito e inténtalo de nuevo.",
  deliveryOff: "No tenemos domicilio propio. Elige Pickup o pide a domicilio por Uber Eats o DoorDash.",
  shippingOff: "El envío nacional no está disponible en este momento.",
  notShippable: "Los productos del restaurante no se pueden enviar por paquetería. Quítalos o elige Pickup.",
  noZone: "Por ahora no enviamos a ese estado. Escríbenos por WhatsApp.",
  noSauces: "Agrega al menos una salsa para cotizar el envío.",
  tooHeavy: (lb: number) => `Tu pedido pesa más de ${lb} lb. Escríbenos por WhatsApp y te cotizamos un envío especial.`,
  quoteFailed: "No pudimos cotizar el envío. Intenta de nuevo.",
};

const en: typeof es = {
  invalidRequest: "Invalid request.",
  chooseOne: (g) => `Choose only one option in "${g}".`,
  chooseRequired: (g) => `Choose an option in "${g}".`,
  maxOptions: (n, g) => `Up to ${n} options in "${g}".`,
  notFound: "Product not found.",
  soldOut: "Sold out.",
  name: "Enter your name.",
  phone: "Enter a valid phone number (10 digits).",
  email: "Enter a valid email (e.g. you@email.com).",
  address: "Enter the delivery address.",
  city: "Enter the shipping city.",
  state: "Choose the shipping state.",
  zip: "Enter a valid 5-digit ZIP code.",
  location: "Choose the location where you'll pick up your order.",
  emptyCart: "Your cart is empty.",
  tooManyLines: "Your order has too many items.",
  cartChanged: "Something in your cart changed or is missing an option. Check your cart and try again.",
  deliveryOff: "We don't have our own delivery. Choose Pickup or order delivery through Uber Eats or DoorDash.",
  shippingOff: "Nationwide shipping isn't available right now.",
  notShippable: "Restaurant items can't be shipped. Remove them or choose Pickup.",
  noZone: "We don't ship to that state yet. Message us on WhatsApp.",
  noSauces: "Add at least one sauce to get a shipping quote.",
  tooHeavy: (lb) => `Your order weighs more than ${lb} lb. Message us on WhatsApp for a special shipping quote.`,
  quoteFailed: "We couldn't get a shipping quote. Please try again.",
};

export const messages = { es, en };
export type Messages = typeof es;
export const msg = (lang: Lang | undefined): Messages => messages[lang === "en" ? "en" : "es"];
export const parseLang = (v: unknown): Lang => (v === "en" ? "en" : "es");
