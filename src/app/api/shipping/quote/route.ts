import { NextResponse } from "next/server";
import type { CartLine, ShippingQuoteResponse } from "@/types";
import { shop } from "@/data/restaurant";
import { priceLines } from "@/lib/cart";
import { quoteShipping } from "@/lib/shipping";
import { msg, parseLang } from "@/lib/messages";

/**
 * POST /api/shipping/quote — Cotizador de envío nacional de salsas
 * Body: { state: "NY", zip: "10001", lines: CartLine[] }
 *
 * Hoy usa las tarifas por zona de `shippingConfig`. Para tarifas en vivo
 * (Shippo / EasyPost / UPS), cámbialo aquí: el servidor guarda las llaves
 * y el navegador solo recibe el ShippingQuote final.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json<ShippingQuoteResponse>({ ok: false, error: msg("es").invalidRequest }, { status: 400 });
  }

  const rawLines = Array.isArray(body.lines) ? body.lines.slice(0, shop.maxLines) : [];
  const lines: CartLine[] = rawLines.map((raw) => {
    const r = (raw ?? {}) as Record<string, unknown>;
    return {
      key: String(r.key ?? "").slice(0, 300),
      itemId: String(r.itemId ?? "").slice(0, 60),
      optionIds: Array.isArray(r.optionIds) ? r.optionIds.slice(0, 20).map((o) => String(o).slice(0, 60)) : [],
      quantity: Number(r.quantity) || 1,
      notes: "",
    };
  });

  const result = quoteShipping(priceLines(lines), {
    state: String(body.state ?? ""),
    zip: String(body.zip ?? ""),
  }, parseLang(body.lang));

  if (!result.ok) {
    return NextResponse.json<ShippingQuoteResponse>({ ok: false, error: result.error }, { status: 400 });
  }
  return NextResponse.json<ShippingQuoteResponse>({ ok: true, quote: result.quote });
}
