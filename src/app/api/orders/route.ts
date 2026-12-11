import { NextResponse } from "next/server";
import type { OrderResponse } from "@/types";
import { msg } from "@/lib/messages";
import { buildOrderSummary, parseOrderBody, sendInvoiceEmail } from "@/lib/orderServer";

/**
 * POST /api/orders — pedido SIN pago en línea (pago en persona)
 * ------------------------------------------------------------
 * 1. Valida los datos del cliente y del carrito (src/lib/orderServer.ts).
 *    El campo `customer.apt` (Apto / Casa / Suite / Unidad) es OPCIONAL:
 *    si llega vacío no hay error; si llega, sale en la factura y en WhatsApp.
 * 2. RECALCULA precios, impuesto, envío y total desde el catálogo oficial.
 * 3. Genera el número de orden corto (DJ-8A4F2C).
 * 4. Envía la factura/comanda a djeankusa@gmail.com vía Resend.
 *    → Si RESEND_API_KEY no existe o Resend falla, el pedido IGUAL se
 *      confirma (emailSent: false) y el cliente sigue a WhatsApp.
 *
 * El pago con tarjeta va por /api/checkout (Stripe Checkout).
 *
 * Variables de entorno (Vercel → Settings → Environment Variables):
 *   RESEND_API_KEY     (obligatoria para enviar correos)  re_xxxxxxxx
 *   ORDER_EMAIL_FROM   (opcional) remitente con dominio verificado en Resend
 *   ORDER_EMAIL_TO     (opcional) cambia el destinatario; por defecto shop.orderEmail.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json<OrderResponse>({ ok: false, error: msg("es").invalidRequest }, { status: 400 });
  }

  const parsed = parseOrderBody(body);
  if (!parsed.ok) {
    return NextResponse.json<OrderResponse>({ ok: false, error: parsed.error }, { status: 400 });
  }

  const built = buildOrderSummary(parsed);
  if (!built.ok) {
    return NextResponse.json<OrderResponse>({ ok: false, error: built.error }, { status: 400 });
  }
  const summary = built.summary;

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
