/* ============================================================
 * Envío nacional de salsas (lógica pura, cliente + servidor).
 * Tarifa FIJA por pedido: Florida $10.99 · resto de EE. UU. $16.99.
 * Las tarifas se editan en `shippingConfig` (src/data/restaurant.ts).
 *
 * ── PUNTO DE EXTENSIÓN: TARIFAS EN VIVO ──────────────────────
 * Para usar tarifas reales de USPS/UPS/FedEx (Shippo, EasyPost,
 * ShipStation), reemplaza el cálculo dentro de `quoteShipping`
 * en /api/shipping/quote y /api/orders. La firma de la cotización
 * (ShippingQuote) no cambia, así que la UI sigue igual.
 * ============================================================ */

import type { CartLine, Lang, PricedLine, ShippingQuote } from "@/types";
import { msg } from "@/lib/messages";
import { shippingConfig } from "@/data/restaurant";
import { findItem, round2 } from "@/lib/cart";

export const US_STATES: [code: string, name: string][] = [
  ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"], ["CA", "California"],
  ["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"], ["DC", "District of Columbia"], ["FL", "Florida"],
  ["GA", "Georgia"], ["HI", "Hawaii"], ["ID", "Idaho"], ["IL", "Illinois"], ["IN", "Indiana"],
  ["IA", "Iowa"], ["KS", "Kansas"], ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"],
  ["MD", "Maryland"], ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"], ["MS", "Mississippi"],
  ["MO", "Missouri"], ["MT", "Montana"], ["NE", "Nebraska"], ["NV", "Nevada"], ["NH", "New Hampshire"],
  ["NJ", "New Jersey"], ["NM", "New Mexico"], ["NY", "New York"], ["NC", "North Carolina"], ["ND", "North Dakota"],
  ["OH", "Ohio"], ["OK", "Oklahoma"], ["OR", "Oregon"], ["PA", "Pennsylvania"], ["RI", "Rhode Island"],
  ["SC", "South Carolina"], ["SD", "South Dakota"], ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"],
  ["VT", "Vermont"], ["VA", "Virginia"], ["WA", "Washington"], ["WV", "West Virginia"], ["WI", "Wisconsin"],
  ["WY", "Wyoming"],
];

export const ZIP_RE = /^\d{5}(-\d{4})?$/;

export const isValidState = (code: string) => US_STATES.some(([c]) => c === code.toUpperCase());

export const zoneForState = (state: string) =>
  isValidState(state)
    ? shippingConfig.zones.find((z) => z.states.includes(state.toUpperCase())) ?? shippingConfig.zones.find((z) => z.states.includes("*"))
    : undefined;

/** Peso de envío de una línea en onzas (producto base + presentación elegida) × cantidad */
export function lineWeightOz(line: Pick<CartLine, "itemId" | "optionIds" | "quantity">) {
  const item = findItem(line.itemId);
  if (!item) return 0;
  let oz = item.weightOz ?? 0;
  for (const ref of line.optionIds) {
    const [gId, oId] = ref.split(":");
    oz += item.optionGroups?.find((g) => g.id === gId)?.options.find((o) => o.id === oId)?.weightOz ?? 0;
  }
  return oz * line.quantity;
}

/** Huella de carrito + destino: si cambia algo, la cotización deja de ser válida. */
export function quoteKey(lines: Pick<CartLine, "itemId" | "optionIds" | "quantity">[], state: string, zip: string) {
  const items = lines
    .map((l) => `${l.itemId}:${[...l.optionIds].sort().join("+")}x${l.quantity}`)
    .sort()
    .join(",");
  return `${state.toUpperCase()}|${zip.slice(0, 5)}|${items}`;
}

export type QuoteResult = { ok: true; quote: ShippingQuote } | { ok: false; error: string };

/**
 * Cotiza el envío de las líneas ENVIABLES (las demás se ignoran).
 * `lines` deben venir ya validadas/preciadas desde el catálogo (priceLines).
 */
export function quoteShipping(lines: PricedLine[], dest: { state: string; zip: string }, lang: Lang = "es"): QuoteResult {
  const m = msg(lang);
  if (!shippingConfig.enabled) return { ok: false, error: m.shippingOff };

  const state = dest.state.trim().toUpperCase();
  const zip = dest.zip.trim();
  if (!isValidState(state)) return { ok: false, error: m.state };
  if (!ZIP_RE.test(zip)) return { ok: false, error: m.zip };

  const zone = zoneForState(state);
  if (!zone) return { ok: false, error: m.noZone };

  const shippable = lines.filter((l) => findItem(l.itemId)?.shippable);
  if (shippable.length === 0) return { ok: false, error: m.noSauces };

  const weightOz = shippable.reduce((sum, l) => sum + lineWeightOz(l), 0);
  const weightLb = Math.max(1, Math.ceil(weightOz / 16)); // las paqueteras cobran por libra completa
  if (weightLb > shippingConfig.maxWeightLb) {
    return { ok: false, error: m.tooHeavy(shippingConfig.maxWeightLb) };
  }

  // Tarifa fija por pedido según el estado (no depende del peso)
  const baseFee = round2(zone.fee);

  const sauceSubtotal = shippable.reduce((sum, l) => sum + l.lineTotal, 0);
  const freeShippingApplied =
    shippingConfig.freeShippingThreshold !== null && sauceSubtotal >= shippingConfig.freeShippingThreshold;

  return {
    ok: true,
    quote: {
      fee: freeShippingApplied ? 0 : baseFee,
      baseFee,
      freeShippingApplied,
      zone: zone.zone,
      zoneLabel: zone.label,
      weightLb,
      etaDays: zone.eta,
      state,
      zip,
      key: quoteKey(shippable, state, zip),
    },
  };
}

/** Cuánto falta para el envío gratis (null si ya aplica o está desactivado) */
export function amountToFreeShipping(sauceSubtotal: number) {
  const t = shippingConfig.freeShippingThreshold;
  if (t === null) return null;
  const missing = round2(t - sauceSubtotal);
  return missing > 0 ? missing : null;
}

export const etaLabel = (eta: [number, number], lang: Lang = "es") =>
  `${eta[0]}–${eta[1]} ${lang === "en" ? "business days" : "días hábiles"}`;

/** Calle + Apto/Casa/Suite/Unidad (si existe): "123 Main St, Apt 302" */
export const streetLine = (c: { address: string; apt?: string }) =>
  [c.address.trim(), (c.apt ?? "").trim()].filter(Boolean).join(", ");

/** Dirección completa en una línea: "123 Main St, Apt 302, Miami, FL 33101" */
export const shippingAddressLine = (c: { address: string; apt?: string; city: string; state: string; zip: string }) =>
  [streetLine(c), c.city, [c.state, c.zip].filter(Boolean).join(" ")].filter(Boolean).join(", ");
