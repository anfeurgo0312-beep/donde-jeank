/* ============================================================
 * Utilidades de pedido compartidas (navegador + servidor):
 * número de orden, fecha legible y mensaje de WhatsApp.
 * ============================================================ */

import type { OrderSummary } from "@/types";
import { brand, contact, shippingConfig, shop } from "@/data/restaurant";
import { fullAddress } from "@/lib/utils";
import { tx } from "@/lib/i18n";
import { etaLabel, shippingAddressLine } from "@/lib/shipping";

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // sin 0/O/1/I/L para evitar confusiones

function randomCode(length: number) {
  const bytes = new Uint8Array(length);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

/**
 * Número de orden único y fácil de dictar por teléfono.
 * Formato: DJ-2026-1203-K7Q4M  (prefijo-año-mesdía-código de 5 caracteres;
 * ~28 millones de combinaciones por día, prácticamente sin repetidos)
 * Usa la fecha de Orlando para que coincida con el día de trabajo del local.
 */
export function generateOrderNumber(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: brand.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${shop.orderPrefix}-${get("year")}-${get("month")}${get("day")}-${randomCode(5)}`;
}

/** "jueves, 3 de diciembre de 2026, 11:50 a. m." en hora de Orlando */
export function formatOrderDate(iso: string) {
  return new Intl.DateTimeFormat("es-US", {
    timeZone: brand.timezone,
    dateStyle: "full",
    timeStyle: "short",
  }).format(new Date(iso));
}

export const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

export const modeLabel = (mode: OrderSummary["mode"]) =>
  mode === "pickup" ? "Pickup en sede" : mode === "shipping" ? "Envío nacional (paquetería)" : "Delivery";

/** Descripción del envío nacional para factura y WhatsApp */
export function shippingDetail(o: OrderSummary) {
  if (!o.shipping) return "";
  const s = o.shipping;
  return `Zona ${s.zone} (${tx(s.zoneLabel, "es")}) · ${s.weightLb} lb · ${etaLabel(s.etaDays)}${s.coldPackFee > 0 ? " · empaque frío" : ""}`;
}

/** Mensaje de WhatsApp para el restaurante (usa *negrita* de WhatsApp). */
export function buildWhatsAppMessage(o: OrderSummary) {
  const lines: string[] = [
    `🌭 *NUEVO PEDIDO — ${brand.fullName.toUpperCase()}*`,
    `*Orden:* ${o.orderNumber}`,
    `*Fecha:* ${formatOrderDate(o.createdAt)}`,
    "",
    `*Modalidad:* ${modeLabel(o.mode)}`,
  ];

  if (o.mode === "pickup" && o.location) {
    lines.push(`*Sede:* ${tx(o.location.name, "es")} — ${fullAddress(o.location)}`);
  }

  lines.push("", "*Cliente*", `• ${o.customer.name}`, `• Tel: ${o.customer.phone}`);
  if (o.customer.email) lines.push(`• Email: ${o.customer.email}`);
  if (o.mode === "delivery" && o.customer.address) lines.push(`• Dirección: ${o.customer.address}`);
  if (o.mode === "shipping") lines.push(`• Enviar a: ${shippingAddressLine(o.customer)}`);

  lines.push("", "*Pedido*");
  for (const l of o.lines) {
    lines.push(`${l.quantity}x ${l.name} — ${usd(l.lineTotal)}`);
    if (l.optionLabels.length) lines.push(`   ↳ ${l.optionLabels.join(", ")}`);
    if (l.notes) lines.push(`   ✎ Nota: ${l.notes}`);
  }

  lines.push(
    "",
    `Subtotal: ${usd(o.totals.subtotal)}`,
    o.totals.taxRate > 0
      ? `Impuesto (${(o.totals.taxRate * 100).toFixed(1)}%): ${usd(o.totals.tax)}`
      : "Impuesto: no aplica (envío fuera de FL)",
  );
  if (o.mode === "delivery") {
    lines.push(`Domicilio: ${o.totals.deliveryFee > 0 ? usd(o.totals.deliveryFee) : "por confirmar"}`);
  }
  if (o.mode === "shipping") {
    lines.push(`Envío: ${o.totals.shippingFee > 0 ? usd(o.totals.shippingFee) : "GRATIS"}`);
    if (o.shipping) lines.push(`   ↳ ${shippingDetail(o)}`);
  }
  lines.push(`*TOTAL: ${usd(o.totals.total)}*`);
  if (o.payment) lines.push(`✅ *PAGADO CON TARJETA (Stripe): ${usd(o.payment.amount)}*`);

  if (o.customer.notes) lines.push("", `*Notas:* ${o.customer.notes}`);
  if (o.mode === "shipping" && !o.payment) lines.push("", `💳 ${tx(shippingConfig.paymentNote, "es")}`);
  lines.push("", o.payment ? "Ya pagué en línea. ¡Gracias! 🙌" : "Por favor confírmenme el pedido. ¡Gracias! 🙌");

  return lines.join("\n");
}

export function whatsappOrderUrl(o: OrderSummary) {
  return `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(buildWhatsAppMessage(o))}`;
}
