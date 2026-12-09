/* ============================================================
 * Stripe — SOLO SERVIDOR
 * Variables de entorno (Vercel → Settings → Environment Variables):
 *   STRIPE_SECRET_KEY                   sk_live_… / sk_test_…   (obligatoria)
 *   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY  pk_live_… / pk_test_…   (no se necesita
 *                                       para redirigir a Checkout; queda lista)
 *   NEXT_PUBLIC_SITE_URL                https://www.donde-jeank.us
 *   STRIPE_WEBHOOK_SECRET               whsec_… (opcional, recomendado)
 * Ninguna llave se escribe en el código.
 * ============================================================ */

import Stripe from "stripe";
import type { OrderSummary } from "@/types";
import { decodeOrderMetadata, sendInvoiceEmail } from "@/lib/orderServer";

let client: Stripe | null = null;

/** Cliente de Stripe (null si falta STRIPE_SECRET_KEY). */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  if (!client) client = new Stripe(key, { maxNetworkRetries: 2, timeout: 15000 });
  return client;
}

/** URL pública del sitio para success/cancel (sin "/" final). */
export function siteUrl(request?: Request): string {
  const env = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (env) return env.replace(/\/+$/, "");
  if (request) return new URL(request.url).origin;
  return "https://www.donde-jeank.us";
}

/** Dólares → centavos sin errores de punto flotante */
export const toCents = (usd: number) => Math.round((usd + Number.EPSILON) * 100);

/**
 * Pedido pagado: arma el resumen desde la sesión y envía la factura UNA sola vez.
 * Lo llaman la página de confirmación y el webhook (lo que llegue primero).
 * Se marca `notified=1` en el PaymentIntent y Resend usa llave de idempotencia,
 * así que no se duplican correos.
 */
export async function finalizePaidSession(
  stripe: Stripe,
  sessionId: string,
): Promise<{ status: "paid" | "unpaid" | "expired"; summary?: OrderSummary; emailSent?: boolean }> {
  const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ["payment_intent"] });

  if (session.payment_status !== "paid") {
    return { status: session.status === "expired" ? "expired" : "unpaid" };
  }

  const summary = decodeOrderMetadata(session.metadata);
  if (!summary) return { status: "paid" };

  summary.payment = {
    provider: "stripe",
    status: "paid",
    amount: (session.amount_total ?? 0) / 100,
    sessionId: session.id,
  };

  const pi = session.payment_intent;
  const piObj = pi && typeof pi === "object" ? pi : null;
  const alreadyNotified = piObj?.metadata?.notified === "1";

  let emailSent = alreadyNotified;
  if (!alreadyNotified) {
    emailSent = await sendInvoiceEmail(summary);
    if (emailSent && piObj) {
      await stripe.paymentIntents
        .update(piObj.id, { metadata: { notified: "1" } })
        .catch((err: unknown) => console.error("[stripe] No se pudo marcar notified:", err));
    }
    console.info(`[stripe] Pago ${summary.orderNumber} · ${summary.payment.amount} USD · correo ${emailSent ? "enviado" : "NO enviado"}`);
  }

  return { status: "paid", summary, emailSent };
}
