import { NextResponse } from "next/server";
import type { CartLine, CustomerInfo, OrderMode, OrderResponse, OrderSummary } from "@/types";
import { locations, shippingConfig, shop } from "@/data/restaurant";
import { computeTotals, isShippableLine, priceLines } from "@/lib/cart";
import { isValidState, quoteShipping, ZIP_RE } from "@/lib/shipping";
import { generateOrderNumber } from "@/lib/order";
import { buildInvoiceHtml, buildInvoiceSubject, buildInvoiceText } from "@/lib/invoice";

/**
 * POST /api/orders
 * ------------------------------------------------------------
 * 1. Valida los datos del cliente y del carrito.
 * 2. RECALCULA precios, impuesto y total desde el catálogo oficial
 *    (nunca confía en precios enviados por el navegador).
 *    En envío nacional también recalcula el costo de envío (quoteShipping)
 *    y rechaza productos del restaurante que no se pueden enviar.
 * 3. Genera el número de orden (DJ-2026-1203-K7Q4M).
 * 4. Envía la factura/comanda en HTML a djeankusa@gmail.com vía Resend.
 *    → Si RESEND_API_KEY no existe o Resend falla, el pedido IGUAL se
 *      confirma (emailSent: false) y el cliente sigue a WhatsApp.
 *
 * Variables de entorno (Vercel → Settings → Environment Variables):
 *   RESEND_API_KEY     (obligatoria para enviar correos)  re_xxxxxxxx
 *   ORDER_EMAIL_FROM   (opcional) remitente con dominio verificado en Resend,
 *                      ej. "Donde Jeank <pedidos@donde-jeank.us>".
 *                      Sin ella se usa onboarding@resend.dev (solo puede enviar
 *                      al correo con el que creaste la cuenta de Resend).
 *   ORDER_EMAIL_TO     (opcional) cambia el destinatario; por defecto shop.orderEmail.
 *
 * ── PUNTO DE EXTENSIÓN: STRIPE CHECKOUT ─────────────────────
 * Cuando quieras cobrar en línea:
 *   1. npm i stripe  · agrega STRIPE_SECRET_KEY y STRIPE_WEBHOOK_SECRET en Vercel.
 *   2. Llena `stripePriceId` en los productos de src/data/restaurant.ts
 *      (o usa price_data con unitPrice de priceLines()).
 *   3. Aquí, después de calcular `summary`, crea la sesión:
 *        const session = await stripe.checkout.sessions.create({
 *          mode: "payment",
 *          line_items: summary.lines.map(l => ({
 *            quantity: l.quantity,
 *            price_data: { currency: "usd", unit_amount: Math.round(l.unitPrice * 100),
 *                          product_data: { name: l.name, description: l.optionLabels.join(", ") || undefined } },
 *          })),
 *          automatic_tax: { enabled: true },  // o una línea con summary.totals.tax
 *          metadata: { orderNumber: summary.orderNumber },
 *          success_url: `${origin}/?pedido=${summary.orderNumber}`,
 *          cancel_url: `${origin}/#menu`,
 *        });
 *      y devuelve { checkoutUrl: session.url } para redirigir desde CartDrawer.
 *   4. Mueve el envío del correo a un webhook nuevo
 *      (src/app/api/stripe/webhook/route.ts, evento checkout.session.completed)
 *      para enviar la factura solo cuando el pago se confirme.
 * ─────────────────────────────────────────────────────────────
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clip = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

function parseBody(body: unknown):
  | { ok: true; mode: OrderMode; locationId: string; customer: CustomerInfo; lines: CartLine[]; isBot: boolean }
  | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Solicitud inválida." };
  const b = body as Record<string, unknown>;
  const c = (b.customer ?? {}) as Record<string, unknown>;

  const mode: OrderMode = b.mode === "delivery" ? "delivery" : b.mode === "shipping" ? "shipping" : "pickup";
  if (mode === "delivery" && !shop.delivery.enabled) return { ok: false, error: "El delivery no está disponible en este momento." };
  if (mode === "shipping" && !shippingConfig.enabled) return { ok: false, error: "El envío nacional no está disponible en este momento." };

  const customer: CustomerInfo = {
    name: clip(c.name, 80),
    phone: clip(c.phone, 30),
    email: clip(c.email, 120).toLowerCase(),
    address: clip(c.address, 250),
    city: mode === "shipping" ? clip(c.city, 80) : "",
    state: mode === "shipping" ? clip(c.state, 2).toUpperCase() : "",
    zip: mode === "shipping" ? clip(c.zip, 10) : "",
    notes: clip(c.notes, 500),
  };

  if (customer.name.length < 2) return { ok: false, error: "Escribe tu nombre." };
  if (customer.phone.replace(/\D/g, "").length < 10) return { ok: false, error: "Escribe un teléfono válido (10 dígitos)." };
  if (customer.email && !EMAIL_RE.test(customer.email)) return { ok: false, error: "El correo no es válido." };
  if ((mode === "delivery" || mode === "shipping") && customer.address.length < 6) return { ok: false, error: "Escribe la dirección de entrega." };
  if (mode === "shipping") {
    if (customer.city.length < 2) return { ok: false, error: "Escribe la ciudad de envío." };
    if (!isValidState(customer.state)) return { ok: false, error: "Elige el estado de envío." };
    if (!ZIP_RE.test(customer.zip)) return { ok: false, error: "Escribe un ZIP válido de 5 dígitos." };
  }

  const locationId = clip(b.locationId, 40);
  if (mode === "pickup" && !locations.some((l) => l.id === locationId)) {
    return { ok: false, error: "Elige la sede donde recogerás tu pedido." };
  }

  if (!Array.isArray(b.lines) || b.lines.length === 0) return { ok: false, error: "Tu carrito está vacío." };
  if (b.lines.length > shop.maxLines) return { ok: false, error: "El pedido tiene demasiados productos." };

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

  return { ok: true, mode, locationId, customer, lines, isBot: Boolean(clip(b.website, 100)) };
}

async function sendInvoiceEmail(summary: OrderSummary): Promise<boolean> {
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
        tags: [{ name: "type", value: "order" }],
      },
      `order-${summary.orderNumber}`,
    );

    // 2) Copia al cliente: solo con dominio propio verificado (onboarding@resend.dev no lo permite)
    if (sent && customFrom && summary.customer.email) {
      await send(
        {
          from: customFrom,
          to: [summary.customer.email],
          subject: `Recibimos tu pedido ${summary.orderNumber} · Donde Jeank`,
          html,
          text,
          reply_to: to,
        },
        `order-${summary.orderNumber}-customer`,
      ).catch(() => false);
    }

    return sent;
  } catch (err) {
    console.error("[orders] Error enviando correo:", err);
    return false;
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json<OrderResponse>({ ok: false, error: "Solicitud inválida." }, { status: 400 });
  }

  const parsed = parseBody(body);
  if (!parsed.ok) {
    return NextResponse.json<OrderResponse>({ ok: false, error: parsed.error }, { status: 400 });
  }

  const priced = priceLines(parsed.lines);
  if (priced.length !== parsed.lines.length) {
    // Nunca cobramos algo distinto a lo que el cliente vio: si una línea no es válida, se rechaza todo.
    return NextResponse.json<OrderResponse>(
      { ok: false, error: "Algún producto de tu carrito cambió o le falta una opción. Revisa tu carrito e inténtalo de nuevo." },
      { status: 400 },
    );
  }

  // Envío nacional: solo salsas en frasco + cotización calculada aquí (nunca la del navegador)
  let shipping: OrderSummary["shipping"];
  if (parsed.mode === "shipping") {
    if (!priced.every(isShippableLine)) {
      return NextResponse.json<OrderResponse>(
        { ok: false, error: "Los productos del restaurante no se pueden enviar por paquetería. Quítalos o elige Pickup / Delivery." },
        { status: 400 },
      );
    }
    const q = quoteShipping(priced, { state: parsed.customer.state, zip: parsed.customer.zip });
    if (!q.ok) return NextResponse.json<OrderResponse>({ ok: false, error: q.error }, { status: 400 });
    shipping = q.quote;
  }

  const summary: OrderSummary = {
    orderNumber: generateOrderNumber(),
    createdAt: new Date().toISOString(),
    mode: parsed.mode,
    location: parsed.mode === "pickup" ? locations.find((l) => l.id === parsed.locationId) : undefined,
    customer: parsed.customer,
    lines: priced,
    totals: computeTotals(priced, parsed.mode, { shippingFee: shipping?.fee, shipToState: parsed.customer.state }),
    shipping,
  };

  // Bot (campo trampa lleno): respondemos OK sin enviar nada.
  if (parsed.isBot) {
    return NextResponse.json<OrderResponse>({ ok: true, orderNumber: summary.orderNumber, createdAt: summary.createdAt, emailSent: false, totals: summary.totals });
  }

  console.info(`[orders] ${summary.orderNumber} · ${summary.mode} · ${summary.totals.total} USD · ${summary.customer.name}`);

  const emailSent = await sendInvoiceEmail(summary);

  return NextResponse.json<OrderResponse>({
    ok: true,
    orderNumber: summary.orderNumber,
    createdAt: summary.createdAt,
    emailSent,
    totals: summary.totals,
    shipping: summary.shipping,
  });
}

