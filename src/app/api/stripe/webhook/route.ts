import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { finalizePaidSession, getStripe } from "@/lib/stripe";

/**
 * POST /api/stripe/webhook  (OPCIONAL, recomendado)
 * ------------------------------------------------------------
 * Garantiza que la factura llegue al restaurante aunque el cliente
 * cierre la pestaña antes de volver al sitio después de pagar.
 *
 * Para activarlo:
 *   1. Stripe Dashboard → Developers → Webhooks → Add endpoint
 *      URL: https://www.donde-jeank.us/api/stripe/webhook
 *      Eventos: checkout.session.completed, checkout.session.async_payment_succeeded
 *   2. Copia el "Signing secret" (whsec_…) a Vercel como STRIPE_WEBHOOK_SECRET.
 * Sin esa variable, este endpoint responde 501 y todo lo demás sigue funcionando.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const stripe = getStripe();
  if (!secret || !stripe) {
    return NextResponse.json({ received: false, error: "webhook_not_configured" }, { status: 501 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "missing_signature" }, { status: 400 });

  let event: Stripe.Event;
  try {
    const raw = await request.text();
    event = stripe.webhooks.constructEvent(raw, signature, secret);
  } catch (err) {
    console.error("[stripe/webhook] Firma inválida:", err);
    return NextResponse.json({ error: "invalid_signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object as Stripe.Checkout.Session;
    try {
      await finalizePaidSession(stripe, session.id);
    } catch (err) {
      console.error("[stripe/webhook] Error procesando el pago:", err);
      // 500 → Stripe reintenta automáticamente
      return NextResponse.json({ error: "processing_failed" }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
