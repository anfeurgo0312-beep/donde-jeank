/* ============================================================
 * Lógica de pedidos SOLO DEL SERVIDOR
 * (la usan /api/orders, /api/checkout y el webhook de Stripe)
 *   - parseOrderBody: valida cliente + carrito
 *   - buildOrderSummary: recalcula precios, impuesto y envío desde el catálogo
 *   - sendInvoiceEmail: factura/comanda por Resend
 *   - encode/decodeOrderMetadata: guarda el pedido en la sesión de Stripe
 * ============================================================ */

import type { CartLine, CustomerInfo, OrderMode, OrderSummary } from "@/types";
import { locations, shippingConfig, shop } from "@/data/restaurant";
import { computeTotals, isShippableLine, priceLines } from "@/lib/cart";
import { isValidState, quoteShipping, shippingAddressLine, streetLine, ZIP_RE } from "@/lib/shipping";
import { generateOrderNumber } from "@/lib/order";
import { msg, parseLang } from "@/lib/messages";
import type { Lang } from "@/lib/i18n";
import { buildInvoiceHtml, buildInvoiceSubject, buildInvoiceText } from "@/lib/invoice";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clip = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

export interface ParsedOrder {
  mode: OrderMode;
  locationId: string;
  customer: CustomerInfo;
  lines: CartLine[];
  isBot: boolean;
  lang: Lang;
}

/** Valida el cuerpo que envía el navegador. Nunca confía en precios del cliente. */
export function parseOrderBody(body: unknown): ({ ok: true } & ParsedOrder) | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: msg("es").invalidRequest };
  const b = body as Record<string, unknown>;
  const lang = parseLang(b.lang);
  const m = msg(lang);
  const c = (b.customer ?? {}) as Record<string, unknown>;

  const mode: OrderMode = b.mode === "delivery" ? "delivery" : b.mode === "shipping" ? "shipping" : "pickup";
  if (mode === "delivery" && !shop.delivery.enabled) return { ok: false, error: m.deliveryOff };
  if (mode === "shipping" && !shippingConfig.enabled) return { ok: false, error: m.shippingOff };

  const customer: CustomerInfo = {
    name: clip(c.name, 80),
    phone: clip(c.phone, 30),
    email: clip(c.email, 120).toLowerCase(),
    address: clip(c.address, 250),
    // OPCIONAL: Apto / Casa / Suite / Unidad (solo delivery y envío). Vacío = sin error.
    apt: mode === "delivery" || mode === "shipping" ? clip(c.apt, 80) : "",
    city: mode === "shipping" ? clip(c.city, 80) : "",
    state: mode === "shipping" ? clip(c.state, 2).toUpperCase() : "",
    zip: mode === "shipping" ? clip(c.zip, 10) : "",
    notes: clip(c.notes, 500),
  };

  if (customer.name.length < 2) return { ok: false, error: m.name };
  if (customer.phone.replace(/\D/g, "").length < 10) return { ok: false, error: m.phone };
  // Email OBLIGATORIO (lo usan /api/orders y /api/checkout): vacío o inválido = error
  if (!EMAIL_RE.test(customer.email)) return { ok: false, error: m.email };
  if ((mode === "delivery" || mode === "shipping") && customer.address.length < 6) return { ok: false, error: m.address };
  if (mode === "shipping") {
    if (customer.city.length < 2) return { ok: false, error: m.city };
    if (!isValidState(customer.state)) return { ok: false, error: m.state };
    if (!ZIP_RE.test(customer.zip)) return { ok: false, error: m.zip };
  }

  const locationId = clip(b.locationId, 40);
  if (mode === "pickup" && !locations.some((l) => l.id === locationId)) {
    return { ok: false, error: m.location };
  }

  if (!Array.isArray(b.lines) || b.lines.length === 0) return { ok: false, error: m.emptyCart };
  if (b.lines.length > shop.maxLines) return { ok: false, error: m.tooManyLines };

  const lines: CartLine[] = b.lines.map((raw) => {
    const r = (raw ?? {}) as Record<string, unknown>;
    return {
      key: clip(r.key, 300),
      itemId: clip(r.itemId, 60),
      optionIds: Array.isArray(r.optionIds) ? r.optionIds.slice(0, 20).map((o) => clip(o, 60)) : [],
      quantity: Number(r.quantity) || 1,
      notes: clip(r.notes, 200),
    };
  });

  return { ok: true, mode, locationId, customer, lines, isBot: Boolean(clip(b.website, 100)), lang };
}

/**
 * Arma el pedido con precios del catálogo oficial.
 * Devuelve error si alguna línea cambió o no se puede enviar.
 */
export function buildOrderSummary(
  p: Omit<ParsedOrder, "isBot">,
  opts: { orderNumber?: string; createdAt?: string } = {},
): { ok: true; summary: OrderSummary } | { ok: false; error: string } {
  const priced = priceLines(p.lines);
  // Nunca cobramos algo distinto a lo que el cliente vio: si una línea no es válida, se rechaza todo.
  if (priced.length !== p.lines.length) return { ok: false, error: msg(p.lang).cartChanged };

  // Envío nacional: solo salsas + cotización calculada aquí (nunca la del navegador)
  let shipping: OrderSummary["shipping"];
  if (p.mode === "shipping") {
    if (!priced.every(isShippableLine)) return { ok: false, error: msg(p.lang).notShippable };
    const q = quoteShipping(priced, { state: p.customer.state, zip: p.customer.zip }, p.lang);
    if (!q.ok) return { ok: false, error: q.error };
    shipping = q.quote;
  }

  return {
    ok: true,
    summary: {
      orderNumber: opts.orderNumber ?? generateOrderNumber(),
      createdAt: opts.createdAt ?? new Date().toISOString(),
      mode: p.mode,
      location: p.mode === "pickup" ? locations.find((l) => l.id === p.locationId) : undefined,
      customer: p.customer,
      lines: priced,
      totals: computeTotals(priced, p.mode, { shippingFee: shipping?.fee, shipToState: p.customer.state }),
      shipping,
    },
  };
}

/* ------------------------------------------------------------
 * Correo-factura (Resend)
 * Variables: RESEND_API_KEY (obligatoria), ORDER_EMAIL_FROM y ORDER_EMAIL_TO (opcionales)
 * La llave de idempotencia evita correos duplicados del mismo pedido.
 * ---------------------------------------------------------- */
export async function sendInvoiceEmail(summary: OrderSummary): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn(`[orders] RESEND_API_KEY no configurada. Pedido ${summary.orderNumber} registrado sin correo.`);
    return false;
  }

  const customFrom = process.env.ORDER_EMAIL_FROM;
  const from = customFrom || "Donde Jeank Pedidos <onboarding@resend.dev>";
  const to = process.env.ORDER_EMAIL_TO || shop.orderEmail;
  const html = buildInvoiceHtml(summary);
  const text = buildInvoiceText(summary);
  const subject = buildInvoiceSubject(summary);
  const tag = summary.payment ? "paid" : "order";

  const send = async (payload: Record<string, unknown>, idempotencyKey: string) => {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error(`[orders] Resend respondió ${res.status}:`, await res.text().catch(() => ""));
      return false;
    }
    return true;
  };

  try {
    // 1) Comanda para el restaurante
    const sent = await send(
      {
        from,
        to: [to],
        subject,
        html,
        text,
        ...(summary.customer.email ? { reply_to: summary.customer.email } : {}),
        tags: [{ name: "type", value: tag }],
      },
      `${tag}-${summary.orderNumber}`,
    );

    // 2) Copia al cliente: solo con dominio propio verificado (onboarding@resend.dev no lo permite)
    if (sent && customFrom && summary.customer.email) {
      await send(
        {
          from: customFrom,
          to: [summary.customer.email],
          subject: summary.payment
            ? `Pago recibido · Pedido ${summary.orderNumber} · Donde Jeank`
            : `Recibimos tu pedido ${summary.orderNumber} · Donde Jeank`,
          html,
          text,
          reply_to: to,
        },
        `${tag}-${summary.orderNumber}-customer`,
      ).catch(() => false);
    }

    return sent;
  } catch (err) {
    console.error("[orders] Error enviando correo:", err);
    return false;
  }
}

/* ------------------------------------------------------------
 * Pedido ↔ metadata de Stripe
 * Stripe permite 50 llaves de máx. 500 caracteres: el carrito se guarda
 * comprimido en l0, l1, l2… y el resto en llaves cortas.
 * Llaves fijas: 17 (incluye `apt` y `shipTo`) + hasta 30 de líneas = 47 ≤ 50.
 * ---------------------------------------------------------- */
const CHUNK = 480;
const MAX_LINE_KEYS = 30;

export function encodeOrderMetadata(summary: OrderSummary, p: Omit<ParsedOrder, "isBot">): Record<string, string> | null {
  const packed = p.lines
    .map((l) => [l.itemId, l.optionIds.join(","), String(Math.floor(l.quantity)), encodeURIComponent(l.notes)].join("~"))
    .join("|");
  const chunks: string[] = [];
  for (let i = 0; i < packed.length; i += CHUNK) chunks.push(packed.slice(i, i + CHUNK));
  if (chunks.length > MAX_LINE_KEYS) return null;

  const t = summary.totals;
  const meta: Record<string, string> = {
    orderNumber: summary.orderNumber,
    createdAt: summary.createdAt,
    mode: p.mode,
    locationId: p.locationId,
    lang: p.lang,
    name: p.customer.name,
    phone: p.customer.phone,
    email: p.customer.email,
    address: p.customer.address,
    apt: p.customer.apt ?? "",
    city: p.customer.city,
    state: p.customer.state,
    zip: p.customer.zip,
    notes: p.customer.notes,
    // Dirección completa lista para copiar (Stripe Dashboard → metadata)
    shipTo:
      p.mode === "shipping"
        ? shippingAddressLine(p.customer).slice(0, 500)
        : p.mode === "delivery"
          ? streetLine(p.customer).slice(0, 500)
          : "",
    totals: [t.subtotal, t.tax, t.taxRate, t.deliveryFee, t.shippingFee, t.total].join(","),
    lineKeys: String(chunks.length),
  };
  chunks.forEach((c, i) => (meta[`l${i}`] = c));
  // Stripe no acepta valores vacíos como "borrar": se omiten
  return Object.fromEntries(Object.entries(meta).filter(([, v]) => v !== ""));
}

/** Reconstruye el pedido (con los montos que se cobraron) desde la metadata de Stripe. */
export function decodeOrderMetadata(meta: Record<string, string> | null | undefined): OrderSummary | null {
  if (!meta?.orderNumber || !meta.lineKeys) return null;
  const n = Number(meta.lineKeys);
  let packed = "";
  for (let i = 0; i < n; i++) packed += meta[`l${i}`] ?? "";

  const lines: CartLine[] = packed
    .split("|")
    .filter(Boolean)
    .map((row, i) => {
      const [itemId = "", opts = "", qty = "1", notes = ""] = row.split("~");
      let note = "";
      try {
        note = decodeURIComponent(notes);
      } catch {
        note = notes;
      }
      return { key: `stripe-${i}`, itemId, optionIds: opts ? opts.split(",") : [], quantity: Number(qty) || 1, notes: note };
    });

  const mode: OrderMode = meta.mode === "delivery" ? "delivery" : meta.mode === "shipping" ? "shipping" : "pickup";
  const built = buildOrderSummary(
    {
      mode,
      locationId: meta.locationId ?? "",
      lang: parseLang(meta.lang),
      lines,
      customer: {
        name: meta.name ?? "",
        phone: meta.phone ?? "",
        email: meta.email ?? "",
        address: meta.address ?? "",
        apt: meta.apt ?? "",
        city: meta.city ?? "",
        state: meta.state ?? "",
        zip: meta.zip ?? "",
        notes: meta.notes ?? "",
      },
    },
    { orderNumber: meta.orderNumber, createdAt: meta.createdAt },
  );

  // Si el catálogo cambió después del pago, igual se registra el pedido con lo que sí existe
  const summary: OrderSummary = built.ok
    ? built.summary
    : {
        orderNumber: meta.orderNumber,
        createdAt: meta.createdAt ?? new Date().toISOString(),
        mode,
        location: mode === "pickup" ? locations.find((l) => l.id === meta.locationId) : undefined,
        customer: {
          name: meta.name ?? "", phone: meta.phone ?? "", email: meta.email ?? "", address: meta.address ?? "",
          apt: meta.apt ?? "",
          city: meta.city ?? "", state: meta.state ?? "", zip: meta.zip ?? "", notes: meta.notes ?? "",
        },
        lines: priceLines(lines),
        totals: computeTotals(priceLines(lines), mode),
      };

  // Montos que se cobraron (prevalecen sobre un recálculo posterior)
  const [subtotal, tax, taxRate, deliveryFee, shippingFee, total] = (meta.totals ?? "").split(",").map(Number);
  if ([subtotal, tax, taxRate, deliveryFee, shippingFee, total].every((x) => Number.isFinite(x))) {
    summary.totals = { ...summary.totals, subtotal, tax, taxRate, deliveryFee, shippingFee, total };
  }
  return summary;
}
