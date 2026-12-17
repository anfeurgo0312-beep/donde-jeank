"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { CartLine, CartTotals, CustomerInfo, OrderMode, PricedLine, ShippingQuote, ShippingQuoteResponse, Text } from "@/types";
import { useLanguage } from "@/i18n/LanguageContext";
import { msg } from "@/lib/messages";
import { locations, shippingConfig, shop } from "@/data/restaurant";
import { computeTotals, findItem, isShippableLine, lineKey, priceLines, round2, validateOptions } from "@/lib/cart";
import { isValidState, quoteKey, ZIP_RE } from "@/lib/shipping";

type AddResult = { ok: true } | { ok: false; error: string };

interface CartContextValue {
  /** true cuando ya se leyó localStorage (evita parpadeos de contador) */
  hydrated: boolean;
  lines: PricedLine[];
  totals: CartTotals;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (itemId: string, optionIds?: string[], quantity?: number, notes?: string) => AddResult;
  removeLine: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  increment: (key: string) => void;
  decrement: (key: string) => void;
  updateNotes: (key: string, notes: string) => void;
  clearCart: () => void;
  /** Checkout */
  mode: OrderMode;
  setMode: (m: OrderMode) => void;
  locationId: string;
  setLocationId: (id: string) => void;
  customer: CustomerInfo;
  updateCustomer: (patch: Partial<CustomerInfo>) => void;
  /** Último producto agregado (para el aviso flotante) */
  lastAdded: { name: Text; at: number } | null;
  /** ---- Envío nacional de salsas ---- */
  shippableLines: PricedLine[];
  /** Productos del restaurante (no se pueden enviar por paquetería) */
  nonShippableLines: PricedLine[];
  /** Subtotal solo de salsas enviables */
  sauceSubtotal: number;
  /** Cotización vigente para el carrito y destino actuales (null si falta o cambió algo) */
  shippingQuote: ShippingQuote | null;
  shippingStatus: "idle" | "loading" | "error";
  shippingError: string;
  requestShippingQuote: () => Promise<boolean>;
  removeNonShippable: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const emptyCustomer: CustomerInfo = { name: "", phone: "", email: "", address: "", apt: "", city: "", state: "", zip: "", notes: "" };

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* modo incógnito o almacenamiento lleno: el carrito sigue funcionando en memoria */
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [rawLines, setRawLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<OrderMode>("pickup");
  const [locationId, setLocationId] = useState<string>(locations[0]?.id ?? "");
  const [customer, setCustomer] = useState<CustomerInfo>(emptyCustomer);
  const { lang } = useLanguage();
  const [lastAdded, setLastAdded] = useState<{ name: Text; at: number } | null>(null);
  const [quote, setQuote] = useState<ShippingQuote | null>(null);
  const [shippingStatus, setShippingStatus] = useState<"idle" | "loading" | "error">("idle");
  const [shippingError, setShippingError] = useState("");

  /* ---------- Cargar de localStorage ---------- */
  useEffect(() => {
    const saved = readStorage<{ lines?: CartLine[]; mode?: OrderMode; locationId?: string }>(shop.storageKey, {});
    // Re-precia contra el catálogo actual: descarta productos eliminados u opciones inválidas
    // Ids anteriores de las salsas (…-tartara / …-pina) → ids actuales (salsa-tartara / salsa-pina)
    const migrated = (Array.isArray(saved.lines) ? saved.lines : []).map((l) => {
      const legacy = typeof l?.itemId === "string" && /^[a-z]+-(tartara|pina)$/.exec(l.itemId);
      return legacy && !findItem(l.itemId) ? { ...l, itemId: `salsa-${legacy[1]}`, key: String(l.key ?? "").replace(l.itemId, `salsa-${legacy[1]}`) } : l;
    });
    const valid = priceLines(migrated).map(
      ({ key, itemId, optionIds, quantity, notes }) => ({ key, itemId, optionIds, quantity, notes }),
    );
    setRawLines(valid);
    // Un carrito viejo guardado en "delivery" vuelve a Pickup si el delivery propio está apagado
    if ((saved.mode === "delivery" && shop.delivery.enabled) || saved.mode === "pickup" || (saved.mode === "shipping" && shippingConfig.enabled)) setMode(saved.mode);
    if (saved.locationId && locations.some((l) => l.id === saved.locationId)) setLocationId(saved.locationId);

    const savedCustomer = readStorage<Partial<CustomerInfo>>(shop.customerStorageKey, {});
    setCustomer({ ...emptyCustomer, ...savedCustomer, notes: "" });
    setHydrated(true);
  }, []);

  /* ---------- Guardar en localStorage ---------- */
  useEffect(() => {
    if (hydrated) writeStorage(shop.storageKey, { lines: rawLines, mode, locationId });
  }, [rawLines, mode, locationId, hydrated]);

  useEffect(() => {
    // Guarda datos de contacto para el próximo pedido (sin las notas del pedido)
    if (hydrated) {
      const { name, phone, email, address, apt, city, state, zip } = customer;
      writeStorage(shop.customerStorageKey, { name, phone, email, address, apt, city, state, zip });
    }
  }, [customer, hydrated]);

  /* ---------- Bloquear scroll con el drawer abierto ---------- */
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  /* ---------- Acciones ---------- */
  const addItem = useCallback<CartContextValue["addItem"]>((itemId, optionIds = [], quantity = 1, notes = "") => {
    const item = findItem(itemId);
    if (!item) return { ok: false, error: msg(lang).notFound };
    if (item.available === false) return { ok: false, error: msg(lang).soldOut };
    const valid = validateOptions(item, optionIds, lang);
    if (!valid.ok) return valid;

    const cleanNotes = notes.trim().slice(0, 200);
    const key = lineKey(itemId, valid.optionIds, cleanNotes);
    const qty = Math.max(1, Math.floor(quantity));

    setRawLines((prev) => {
      const existing = prev.find((l) => l.key === key);
      if (existing) {
        return prev.map((l) =>
          l.key === key ? { ...l, quantity: Math.min(l.quantity + qty, shop.maxQuantityPerLine) } : l,
        );
      }
      if (prev.length >= shop.maxLines) return prev;
      return [...prev, { key, itemId, optionIds: valid.optionIds, quantity: Math.min(qty, shop.maxQuantityPerLine), notes: cleanNotes }];
    });
    setLastAdded({ name: item.name, at: Date.now() });
    return { ok: true };
  }, [lang]);

  const removeLine = useCallback((key: string) => setRawLines((prev) => prev.filter((l) => l.key !== key)), []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    setRawLines((prev) =>
      quantity <= 0
        ? prev.filter((l) => l.key !== key)
        : prev.map((l) => (l.key === key ? { ...l, quantity: Math.min(Math.floor(quantity), shop.maxQuantityPerLine) } : l)),
    );
  }, []);

  const increment = useCallback(
    (key: string) =>
      setRawLines((prev) =>
        prev.map((l) => (l.key === key ? { ...l, quantity: Math.min(l.quantity + 1, shop.maxQuantityPerLine) } : l)),
      ),
    [],
  );

  const decrement = useCallback(
    (key: string) =>
      setRawLines((prev) =>
        prev.flatMap((l) => (l.key !== key ? [l] : l.quantity <= 1 ? [] : [{ ...l, quantity: l.quantity - 1 }])),
      ),
    [],
  );

  const updateNotes = useCallback((key: string, notes: string) => {
    setRawLines((prev) => {
      const line = prev.find((l) => l.key === key);
      if (!line) return prev;
      const cleanNotes = notes.slice(0, 200);
      const newKey = lineKey(line.itemId, line.optionIds, cleanNotes);
      const duplicate = newKey !== key ? prev.find((l) => l.key === newKey) : undefined;
      if (duplicate) {
        // Si con la nueva nota queda igual a otra línea, se fusionan
        return prev
          .filter((l) => l.key !== key)
          .map((l) => (l.key === newKey ? { ...l, quantity: Math.min(l.quantity + line.quantity, shop.maxQuantityPerLine) } : l));
      }
      return prev.map((l) => (l.key === key ? { ...l, key: newKey, notes: cleanNotes } : l));
    });
  }, []);

  const clearCart = useCallback(() => setRawLines([]), []);
  const updateCustomer = useCallback((patch: Partial<CustomerInfo>) => setCustomer((c) => ({ ...c, ...patch })), []);

  /* ---------- Derivados ---------- */
  const lines = useMemo(() => priceLines(rawLines), [rawLines]);
  const shippableLines = useMemo(() => lines.filter(isShippableLine), [lines]);
  const nonShippableLines = useMemo(() => lines.filter((l) => !isShippableLine(l)), [lines]);
  const sauceSubtotal = useMemo(() => round2(shippableLines.reduce((s, l) => s + l.lineTotal, 0)), [shippableLines]);

  // La cotización solo vale si el carrito de salsas y el destino no cambiaron
  const currentKey = quoteKey(shippableLines, customer.state, customer.zip);
  const shippingQuote = quote && quote.key === currentKey ? quote : null;

  const totals = useMemo(
    () => computeTotals(lines, mode, { shippingFee: shippingQuote?.fee, shipToState: customer.state }),
    [lines, mode, shippingQuote, customer.state],
  );

  /* ---------- Cotizar envío ---------- */
  const requestShippingQuote = useCallback(async () => {
    if (!isValidState(customer.state)) {
      setShippingStatus("error");
      setShippingError(msg(lang).state);
      return false;
    }
    if (!ZIP_RE.test(customer.zip.trim())) {
      setShippingStatus("error");
      setShippingError(msg(lang).zip);
      return false;
    }
    setShippingStatus("loading");
    setShippingError("");
    try {
      const res = await fetch("/api/shipping/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          state: customer.state,
          zip: customer.zip.trim(),
          lines: shippableLines.map(({ key, itemId, optionIds, quantity }) => ({ key, itemId, optionIds, quantity })),
        }),
      });
      const data = (await res.json()) as ShippingQuoteResponse;
      if (!data.ok || !data.quote) throw new Error(data.error || msg(lang).quoteFailed);
      setQuote(data.quote);
      setShippingStatus("idle");
      return true;
    } catch (err) {
      setQuote(null);
      setShippingStatus("error");
      setShippingError(err instanceof Error && err.message !== "Failed to fetch" ? err.message : msg(lang).quoteFailed);
      return false;
    }
  }, [customer.state, customer.zip, shippableLines, lang]);

  // Si ya había cotización para este destino y solo cambió el carrito de salsas, se recotiza solo
  const lastAutoKey = useRef("");
  useEffect(() => {
    if (!quote || shippingQuote || shippableLines.length === 0) return;
    if (quote.state !== customer.state.toUpperCase() || quote.zip !== customer.zip.trim()) return;
    if (lastAutoKey.current === currentKey) return;
    lastAutoKey.current = currentKey;
    const t = setTimeout(() => void requestShippingQuote(), 350);
    return () => clearTimeout(t);
  }, [quote, shippingQuote, shippableLines.length, customer.state, customer.zip, currentKey, requestShippingQuote]);

  const removeNonShippable = useCallback(
    () => setRawLines((prev) => prev.filter((l) => isShippableLine(l))),
    [],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      hydrated,
      lines,
      totals,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem,
      removeLine,
      setQuantity,
      increment,
      decrement,
      updateNotes,
      clearCart,
      mode,
      setMode,
      locationId,
      setLocationId,
      customer,
      updateCustomer,
      lastAdded,
      shippableLines,
      nonShippableLines,
      sauceSubtotal,
      shippingQuote,
      shippingStatus,
      shippingError,
      requestShippingQuote,
      removeNonShippable,
    }),
    [hydrated, lines, totals, isOpen, addItem, removeLine, setQuantity, increment, decrement, updateNotes, clearCart, mode, locationId, customer, updateCustomer, lastAdded, shippableLines, nonShippableLines, sauceSubtotal, shippingQuote, shippingStatus, shippingError, requestShippingQuote, removeNonShippable],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>");
  return ctx;
}
