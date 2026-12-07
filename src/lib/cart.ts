/* ============================================================
 * Lógica pura del carrito (sin React).
 * La usan el navegador (CartContext) y el servidor (/api/orders),
 * así los precios SIEMPRE se calculan desde el catálogo oficial.
 * ============================================================ */

import type { CartLine, CartTotals, Lang, MenuItem, OrderMode, PricedLine } from "@/types";
import { tx } from "@/lib/i18n";
import { msg } from "@/lib/messages";
import { menu, sauceShop, shippingConfig, shop } from "@/data/restaurant";

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Índice rápido id → producto (menú del restaurante + tienda de salsas) */
const itemIndex: Map<string, MenuItem> = new Map(
  [...menu.flatMap((c) => c.items), ...sauceShop.products].map((i) => [i.id, i] as const),
);

export const findItem = (id: string) => itemIndex.get(id);

/** Clave única de una línea: mismo producto + mismas opciones + misma nota = se suman. */
export function lineKey(itemId: string, optionIds: string[], notes: string) {
  return [itemId, [...optionIds].sort().join(","), notes.trim().toLowerCase()].join("|");
}

/**
 * Valida y limpia las opciones elegidas para un producto.
 * Devuelve { ok, optionIds } o { ok: false, error }.
 */
export function validateOptions(
  item: MenuItem,
  optionIds: string[],
  lang: Lang = "es",
): { ok: true; optionIds: string[] } | { ok: false; error: string } {
  const m = msg(lang);
  const groups = item.optionGroups ?? [];
  const clean: string[] = [];

  for (const group of groups) {
    const chosen = Array.from(
      new Set(
        optionIds
          .filter((id) => id.startsWith(`${group.id}:`))
          .map((id) => id.slice(group.id.length + 1))
          .filter((optId) => group.options.some((o) => o.id === optId)),
      ),
    );

    if (group.type === "single") {
      if (chosen.length > 1) return { ok: false, error: m.chooseOne(tx(group.name, lang)) };
      if (group.required && chosen.length === 0) return { ok: false, error: m.chooseRequired(tx(group.name, lang)) };
    } else if (group.max && chosen.length > group.max) {
      return { ok: false, error: m.maxOptions(group.max, tx(group.name, lang)) };
    }
    clean.push(...chosen.map((o) => `${group.id}:${o}`));
  }

  return { ok: true, optionIds: clean };
}

/** Opciones por defecto: primera opción de cada grupo "single" obligatorio. */
export function defaultOptionIds(item: MenuItem): string[] {
  return (item.optionGroups ?? [])
    .filter((g) => g.type === "single" && g.required && g.options.length > 0)
    .map((g) => `${g.id}:${g.options[0].id}`);
}

/**
 * Precio unitario y etiquetas de opciones resueltos desde el catálogo.
 * `name` y `optionLabels` salen en ESPAÑOL (son los que recibe el restaurante
 * en WhatsApp y en la factura). Para mostrarlos al cliente usa `lineLabels(line, lang)`.
 */
export function priceLine(line: CartLine): PricedLine | null {
  const item = findItem(line.itemId);
  if (!item || item.available === false) return null;

  const valid = validateOptions(item, line.optionIds);
  if (!valid.ok) return null;

  let unitPrice = item.price;
  const optionLabels: string[] = [];

  for (const group of item.optionGroups ?? []) {
    for (const ref of valid.optionIds) {
      const [gId, oId] = ref.split(":");
      if (gId !== group.id) continue;
      const opt = group.options.find((o) => o.id === oId);
      if (!opt) continue;
      unitPrice += opt.price;
      optionLabels.push(opt.price > 0 ? `${tx(opt.name, "es")} (+$${opt.price.toFixed(2)})` : tx(opt.name, "es"));
    }
  }

  const quantity = Math.min(Math.max(1, Math.floor(line.quantity)), shop.maxQuantityPerLine);
  unitPrice = round2(unitPrice);

  return {
    ...line,
    optionIds: valid.optionIds,
    quantity,
    name: tx(item.name, "es"),
    unitPrice,
    lineTotal: round2(unitPrice * quantity),
    optionLabels,
    image: item.image,
  };
}

/** Precia todas las líneas y descarta las que ya no existen en el catálogo. */
export function priceLines(lines: CartLine[]): PricedLine[] {
  return lines.map(priceLine).filter((l): l is PricedLine => l !== null);
}

/** ¿Esta línea se puede enviar por paquetería? */
export const isShippableLine = (line: Pick<PricedLine, "itemId">) => findItem(line.itemId)?.shippable === true;

/** Tasa de impuesto según modalidad y destino. */
export function taxRateFor(mode: OrderMode, shipToState = "") {
  if (mode === "shipping" && shippingConfig.floridaTaxOnlyInState && shipToState.toUpperCase() !== "FL") return 0;
  return shop.taxRate;
}

export function computeTotals(
  lines: PricedLine[],
  mode: OrderMode = "pickup",
  opts: { shippingFee?: number; shipToState?: string } = {},
): CartTotals {
  const subtotal = round2(lines.reduce((sum, l) => sum + l.lineTotal, 0));
  const taxRate = taxRateFor(mode, opts.shipToState);
  // Solo productos sin `taxExempt` pagan impuesto
  const taxable = lines.filter((l) => !findItem(l.itemId)?.taxExempt).reduce((sum, l) => sum + l.lineTotal, 0);
  const tax = round2(taxable * taxRate);
  const deliveryFee = mode === "delivery" && lines.length > 0 ? shop.delivery.fee : 0;
  const shippingFee = mode === "shipping" && lines.length > 0 ? round2(opts.shippingFee ?? 0) : 0;
  return {
    subtotal,
    tax,
    taxRate,
    deliveryFee,
    shippingFee,
    total: round2(subtotal + tax + deliveryFee + shippingFee),
    itemCount: lines.reduce((n, l) => n + l.quantity, 0),
  };
}

/** Nombre y opciones de una línea en el idioma del cliente (para mostrar en el carrito). */
export function lineLabels(line: Pick<CartLine, "itemId" | "optionIds">, lang: Lang) {
  const item = findItem(line.itemId);
  if (!item) return { name: line.itemId, options: [] as string[] };
  const options: string[] = [];
  for (const ref of line.optionIds) {
    const [gId, oId] = ref.split(":");
    const opt = item.optionGroups?.find((g) => g.id === gId)?.options.find((o) => o.id === oId);
    if (opt) options.push(opt.price > 0 ? `${tx(opt.name, lang)} (+$${opt.price.toFixed(2)})` : tx(opt.name, lang));
  }
  return { name: tx(item.name, lang), options };
}
