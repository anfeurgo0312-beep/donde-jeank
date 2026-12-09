import { NextResponse } from "next/server";
import type { CheckoutConfirmResponse } from "@/types";
import { finalizePaidSession, getStripe } from "@/lib/stripe";

/**
 * GET /api/checkout/confirm?session_id=cs_…
 * La llama la página /checkout/success: consulta el pago DIRECTAMENTE
 * en Stripe (no confía en la URL), envía la factura si aún no se envió
 * y devuelve el pedido para mostrar la confirmación.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get("session_id") ?? "";
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) {
    return NextResponse.json<CheckoutConfirmResponse>({ ok: false, error: "invalid_session" }, { status: 400 });
  }

  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json<CheckoutConfirmResponse>({ ok: false, error: "stripe_not_configured" }, { status: 503 });
  }

  try {
    const result = await finalizePaidSession(stripe, sessionId);
    return NextResponse.json<CheckoutConfirmResponse>(
      { ok: true, status: result.status, summary: result.summary, emailSent: result.emailSent },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("[checkout/confirm] Error consultando Stripe:", err);
    return NextResponse.json<CheckoutConfirmResponse>({ ok: false, error: "stripe_error" }, { status: 502 });
  }
}
