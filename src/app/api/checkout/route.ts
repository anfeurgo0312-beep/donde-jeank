import { NextResponse } from "next/server";
import type { CheckoutResponse } from "@/types";
import { lineLabels } from "@/lib/cart";
import { msg } from "@/lib/messages";
import { buildOrderSummary, encodeOrderMetadata, parseOrderBody } from "@/lib/orderServer";
import { shippingAddressLine, streetLine } from "@/lib/shipping";
import { getStripe, siteUrl, toCents } from "@/lib/stripe";

/**
 * POST /api/checkout — pago con tarjeta (Stripe Checkout)
 * ------------------------------------------------------------
 * 1. Valida cliente + carrito y RECALCULA todo desde el catálogo
 *    (salsas 12 oz a $11.99, platos del menú, impuesto FL, envío).
 *    Envío nacional = tarifa fija en `shipping_options`:
 *    Florida $10.99 · resto de EE. UU. $16.99 (src/data/restaurant.ts).
 * 2. Crea la Checkout Session con esos montos (nunca los del navegador).
 * 3. Comprueba que el total de Stripe = total calculado; si no, la cancela.
 * 4. Devuelve { url } → el carrito redirige al cliente a Stripe.
 * La dirección (incluido el campo OPCIONAL Apto / Casa / Suite / Unidad)
 * queda en la metadata (`address`, `apt`, `shipTo`) de la sesión y del
 * PaymentIntent, y en envío nacional se le muestra al cliente junto al
 * formulario de dirección de Stripe para que la confirme igual.
 * El correo-factura se envía cuando el pago se confirma
 * (página /checkout/success y/o webhook /api/stripe/webhook).
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (error: string, status = 400) => NextResponse.json<CheckoutResponse>({ ok: false, error }, { status });

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(msg("es").invalidRequest);
  }

  const parsed = parseOrderBody(body);
  if (!parsed.ok) return fail(parsed.error);
  const { lang } = parsed;
  const en = lang === "en";

  if (parsed.isBot) return fail(msg(lang).invalidRequest);

  const stripe = getStripe();
  if (!stripe) {
    console.error("[checkout] Falta STRIPE_SECRET_KEY en las variables de entorno.");
    return fail(
      en
        ? "Card payments are temporarily unavailable. Please choose “Pay in person” or order by WhatsApp."
        : "El pago con tarjeta no está disponible en este momento. Elige “Pago en persona” o pide por WhatsApp.",
      503,
    );
  }

  const built = buildOrderSummary(parsed);
  if (!built.ok) return fail(built.error);
  const summary = built.summary;
  const { totals } = summary;

  const metadata = encodeOrderMetadata(summary, parsed);
  if (!metadata) return fail(msg(lang).tooManyLines);

  // Productos (precio unitario del catálogo, en el idioma del cliente)
  const lineItems = summary.lines.map((l) => {
    const labels = lineLabels(l, lang);
    const description = [labels.options.join(" · "), l.notes ? `✎ ${l.notes}` : ""].filter(Boolean).join(" — ").slice(0, 400);
    return {
      quantity: l.quantity,
      price_data: {
        currency: "usd",
        unit_amount: toCents(l.unitPrice),
        product_data: { name: labels.name, ...(description ? { description } : {}) },
      },
    };
  });

  const extra = (name: string, usd: number) => ({
    quantity: 1,
    price_data: { currency: "usd", unit_amount: toCents(usd), product_data: { name } },
  });
  if (totals.tax > 0) {
    lineItems.push(extra(en ? `Florida sales tax (${(totals.taxRate * 100).toFixed(1)}%)` : `Impuesto Florida (${(totals.taxRate * 100).toFixed(1)}%)`, totals.tax));
  }
  if (totals.deliveryFee > 0) lineItems.push(extra(en ? "Delivery fee" : "Domicilio", totals.deliveryFee));

  // Envío nacional: UNA sola tarifa (la del estado que cotizó el cliente) en shipping_options
  const ship = summary.shipping;
  const shippingCents = summary.mode === "shipping" ? toCents(totals.shippingFee) : 0;
  const shippingOptions =
    summary.mode === "shipping" && ship
      ? [
          {
            shipping_rate_data: {
              type: "fixed_amount" as const,
              fixed_amount: { amount: shippingCents, currency: "usd" },
              display_name:
                ship.state === "FL"
                  ? en ? "Shipping · Florida" : "Envío · Florida"
                  : en ? "Shipping · Rest of US" : "Envío · Resto de EE. UU.",
              delivery_estimate: {
                minimum: { unit: "business_day" as const, value: ship.etaDays[0] },
                maximum: { unit: "business_day" as const, value: ship.etaDays[1] },
              },
            },
          },
        ]
      : undefined;

  // Dirección completa en una línea (con Apto/Casa/Suite/Unidad si el cliente lo escribió)
  const shipTo =
    summary.mode === "shipping"
      ? shippingAddressLine(summary.customer)
      : summary.mode === "delivery"
        ? streetLine(summary.customer)
        : "";
  // Texto junto al formulario de dirección de Stripe (máx. 1200 caracteres)
  const shippingAddressText =
    summary.mode === "shipping" && shipTo
      ? (en
          ? `Address you entered: ${shipTo}. Please use the same address here (put Apt / House / Suite / Unit on "Address line 2").`
          : `Dirección que escribiste: ${shipTo}. Usa la misma dirección aquí (el Apto / Casa / Suite / Unidad va en "Dirección línea 2").`
        ).slice(0, 1200)
      : "";

  // Verificación: lo que cobrará Stripe (productos + impuesto + envío) debe ser exactamente el total calculado
  const expected = toCents(totals.total);
  const sum = lineItems.reduce((n, li) => n + li.price_data.unit_amount * li.quantity, 0) + shippingCents;
  if (sum !== expected) {
    console.error(`[checkout] Descuadre ${summary.orderNumber}: líneas ${sum} vs total ${expected}`);
    return fail(msg(lang).cartChanged);
  }

  const base = siteUrl(request);
  try {
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        locale: en ? "en" : "es",
        line_items: lineItems,
        client_reference_id: summary.orderNumber,
        ...(summary.customer.email ? { customer_email: summary.customer.email } : {}),
        metadata,
        ...(shippingOptions
          ? { shipping_options: shippingOptions, shipping_address_collection: { allowed_countries: ["US" as const] } }
          : {}),
        ...(shippingAddressText ? { custom_text: { shipping_address: { message: shippingAddressText } } } : {}),
        payment_intent_data: {
          description: `Donde Jeank · Pedido ${summary.orderNumber}`,
          metadata: {
            orderNumber: summary.orderNumber,
            ...(shipTo ? { shipTo: shipTo.slice(0, 500) } : {}),
            ...(summary.customer.apt ? { apt: summary.customer.apt } : {}),
          },
        },
        success_url: `${base}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${base}/checkout/cancel?order=${encodeURIComponent(summary.orderNumber)}`,
      },
      { idempotencyKey: `checkout-${summary.orderNumber}` },
    );

    if (session.amount_total !== expected || !session.url) {
      console.error(`[checkout] Stripe devolvió ${session.amount_total} y se esperaba ${expected}. Sesión cancelada.`);
      await stripe.checkout.sessions.expire(session.id).catch(() => undefined);
      return fail(msg(lang).cartChanged);
    }

    console.info(`[checkout] ${summary.orderNumber} · ${summary.mode} · ${totals.total} USD · sesión ${session.id}`);
    return NextResponse.json<CheckoutResponse>({ ok: true, url: session.url, orderNumber: summary.orderNumber });
  } catch (err) {
    console.error("[checkout] Error creando la sesión de Stripe:", err);
    return fail(
      en ? "We couldn't start the card payment. Please try again in a moment." : "No pudimos iniciar el pago con tarjeta. Intenta de nuevo en un momento.",
      502,
    );
  }
}
