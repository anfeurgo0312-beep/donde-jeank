"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Bike,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  MessageSquarePlus,
  ShoppingBag,
  Store,
  Truck,
  X,
} from "lucide-react";
import type { OrderRequest, OrderResponse, OrderSummary } from "@/types";
import { deliveryPlatforms, locations, shippingConfig, shop } from "@/data/restaurant";
import { getOpenStatus } from "@/lib/hours";
import { generateOrderNumber, whatsappOrderUrl } from "@/lib/order";
import { cn, formatPhone, formatPrice, fullAddress } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useRestaurantNow } from "@/components/sections/OpenStatusBadge";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import QuantityStepper from "./QuantityStepper";
import ShippingCalculator from "./ShippingCalculator";
import { isValidState, ZIP_RE } from "@/lib/shipping";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldErrors = Partial<Record<"name" | "phone" | "email" | "address" | "location" | "city" | "state" | "zip" | "shipping", string>>;

/** id del campo a enfocar cuando hay un error (el cotizador del carrito usa el prefijo "cart-ship") */
const focusIdFor = (key: string, mode: string) =>
  mode === "shipping" && ["address", "city", "state", "zip"].includes(key) ? `cart-ship-${key}` : `checkout-${key}`;
type Success = { summary: OrderSummary; emailSent: boolean; waUrl: string };

/* ------------------------------------------------------------
 * Nota editable por línea (se guarda al salir del campo para no
 * perder el foco mientras se escribe)
 * ---------------------------------------------------------- */
function LineNote({ lineKey, notes, onSave }: { lineKey: string; notes: string; onSave: (key: string, v: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(notes);

  if (!editing) {
    return notes ? (
      <button type="button" onClick={() => { setDraft(notes); setEditing(true); }} className="mt-1 block text-left text-xs text-amber-300/90 hover:underline">
        ✎ {notes}
      </button>
    ) : (
      <button type="button" onClick={() => setEditing(true)} className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brand-muted hover:text-brand-orange">
        <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" /> Agregar nota
      </button>
    );
  }

  const save = () => {
    setEditing(false);
    if (draft.trim() !== notes) onSave(lineKey, draft.trim());
  };

  return (
    <input
      autoFocus
      value={draft}
      maxLength={200}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={save}
      onKeyDown={(e) => {
        if (e.key === "Enter") save();
        if (e.key === "Escape") setEditing(false);
      }}
      placeholder="Ej: sin cebolla"
      aria-label="Nota especial del producto"
      className="mt-1.5 h-9 w-full rounded-lg border border-white/10 bg-brand-black px-3 text-base text-white placeholder:text-white/30 focus:border-brand-orange focus:outline-none sm:text-sm"
    />
  );
}

/* ------------------------------------------------------------
 * Campo de texto reutilizable
 * ---------------------------------------------------------- */
function Field({
  id, label, error, optional, children,
}: { id: string; label: string; error?: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-brand-muted">
        {label} {optional && <span className="normal-case tracking-normal text-white/30">(opcional)</span>}
      </label>
      {children}
      {error && <p id={`${id}-error`} className="mt-1 text-sm text-red-400">{error}</p>}
    </div>
  );
}

const inputCls = (hasError?: boolean) =>
  cn(
    "h-12 w-full rounded-xl border bg-brand-black px-4 text-base text-white placeholder:text-white/30 transition-colors focus:outline-none",
    hasError ? "border-brand-red" : "border-white/10 focus:border-brand-orange",
  );

/* ============================================================ */

export default function CartDrawer() {
  const cart = useCart();
  const { lines, totals, isOpen, closeCart, mode, setMode, locationId, setLocationId, customer, updateCustomer } = cart;
  const { shippableLines, nonShippableLines, shippingQuote, removeNonShippable } = cart;
  const now = useRestaurantNow();

  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<Success | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const panelRef = useRef<HTMLElement>(null);

  // Al cerrar después de un pedido exitoso, vuelve al estado normal
  useEffect(() => {
    if (!isOpen && success) {
      const t = setTimeout(() => setSuccess(null), 400);
      return () => clearTimeout(t);
    }
  }, [isOpen, success]);

  useEffect(() => {
    if (isOpen) panelRef.current?.focus();
  }, [isOpen]);

  // Al corregir la dirección o cotizar, se limpian los errores de envío
  useEffect(() => {
    setErrors((x) => (x.address || x.city || x.state || x.zip || x.shipping ? { ...x, address: undefined, city: undefined, state: undefined, zip: undefined, shipping: undefined } : x));
    setFormError("");
  }, [customer.address, customer.city, customer.state, customer.zip, shippingQuote, mode]);

  const selectedLocation = locations.find((l) => l.id === locationId);
  const locationStatus = selectedLocation && now ? getOpenStatus(selectedLocation.hours, now) : null;

  function validate(): FieldErrors {
    const e: FieldErrors = {};
    if (customer.name.trim().length < 2) e.name = "Escribe tu nombre.";
    if (customer.phone.replace(/\D/g, "").length < 10) e.phone = "Escribe un teléfono de 10 dígitos.";
    if (customer.email.trim() && !EMAIL_RE.test(customer.email.trim())) e.email = "El correo no es válido.";
    if (mode === "delivery" && customer.address.trim().length < 6) e.address = "Escribe la dirección de entrega.";
    if (mode === "pickup" && !selectedLocation) e.location = "Elige una sede.";
    if (mode === "shipping") {
      if (customer.address.trim().length < 6) e.address = "Escribe la dirección de envío.";
      if (customer.city.trim().length < 2) e.city = "Escribe la ciudad.";
      if (!isValidState(customer.state)) e.state = "Elige el estado.";
      if (!ZIP_RE.test(customer.zip.trim())) e.zip = "Escribe un ZIP válido de 5 dígitos.";
      if (nonShippableLines.length > 0) e.shipping = "Quita los productos del restaurante para enviar por paquetería.";
      else if (shippableLines.length === 0) e.shipping = "Agrega al menos una salsa en frasco.";
      else if (!shippingQuote && !e.state && !e.zip) e.shipping = "Calcula el costo de envío antes de confirmar.";
    }
    return e;
  }

  async function confirmOrder() {
    setFormError("");
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length) {
      const first = Object.keys(v)[0];
      if (first === "shipping") setFormError(v.shipping ?? "");
      document.getElementById(focusIdFor(first, mode))?.focus();
      return;
    }
    if (lines.length === 0) return;

    setSubmitting(true);

    // Se abre la pestaña de WhatsApp YA (en el clic) para que el navegador
    // no la bloquee como popup; luego se le asigna la URL final.
    const waWindow = window.open("", "_blank");
    if (waWindow) waWindow.opener = null;

    const payload: OrderRequest = {
      mode,
      locationId,
      customer: {
        name: customer.name.trim(),
        phone: customer.phone.trim(),
        email: customer.email.trim(),
        address: mode === "delivery" || mode === "shipping" ? customer.address.trim() : "",
        city: mode === "shipping" ? customer.city.trim() : "",
        state: mode === "shipping" ? customer.state : "",
        zip: mode === "shipping" ? customer.zip.trim() : "",
        notes: customer.notes.trim(),
      },
      lines: lines.map(({ key, itemId, optionIds, quantity, notes }) => ({ key, itemId, optionIds, quantity, notes })),
      website: honeypot,
    };

    let data: OrderResponse | null = null;
    let validationError = false;
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      data = (await res.json()) as OrderResponse;
      if (res.status === 400 && !data.ok) validationError = true;
    } catch {
      data = null; // Sin conexión o error del servidor → seguimos por WhatsApp
    }

    if (validationError) {
      waWindow?.close();
      setFormError(data?.error ?? "Revisa los datos del pedido.");
      setSubmitting(false);
      return;
    }

    // Fallback: si el servidor no respondió, se genera el número en el navegador
    const summary: OrderSummary = {
      orderNumber: data?.ok && data.orderNumber ? data.orderNumber : generateOrderNumber(),
      createdAt: data?.createdAt ?? new Date().toISOString(),
      mode,
      location: mode === "pickup" ? selectedLocation : undefined,
      customer: payload.customer,
      lines,
      totals: data?.totals ?? totals,
      shipping: mode === "shipping" ? (data?.shipping ?? shippingQuote ?? undefined) : undefined,
    };

    const waUrl = whatsappOrderUrl(summary);
    if (waWindow && !waWindow.closed) waWindow.location.href = waUrl;
    else window.location.href = waUrl;

    setSuccess({ summary, emailSent: Boolean(data?.emailSent), waUrl });
    cart.clearCart();
    updateCustomer({ notes: "" });
    setSubmitting(false);
  }

  return (
    <div className={cn("fixed inset-0 z-[60]", isOpen ? "pointer-events-auto" : "pointer-events-none")} inert={!isOpen}>
      {/* Fondo */}
      <button
        type="button"
        tabIndex={-1}
        aria-label="Cerrar carrito"
        onClick={closeCart}
        className={cn("absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-300", isOpen ? "opacity-100" : "opacity-0")}
      />

      {/* Panel */}
      <aside
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
        className={cn(
          "absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-brand-surface shadow-2xl outline-none transition-transform duration-300 ease-out",
          isOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flag-stripe h-1 w-full shrink-0 opacity-80" aria-hidden="true" />
        <header className="flex shrink-0 items-center justify-between border-b border-white/5 px-5 py-4">
          <h2 className="flex items-center gap-2 font-display text-3xl uppercase tracking-wide">
            <ShoppingBag className="h-6 w-6 text-brand-orange" aria-hidden="true" />
            Tu pedido
            {totals.itemCount > 0 && !success && (
              <span className="rounded-full bg-brand-orange px-2 py-0.5 font-sans text-xs font-bold text-black">{totals.itemCount}</span>
            )}
          </h2>
          <button type="button" onClick={closeCart} aria-label="Cerrar carrito" className="grid h-10 w-10 place-items-center rounded-full bg-white/5 hover:bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* ---------- Pedido confirmado ---------- */}
        {success ? (
          <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto p-8 text-center" role="status" aria-live="polite">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-emerald-500/15">
              <CheckCircle2 className="h-10 w-10 text-emerald-400" aria-hidden="true" />
            </span>
            <h3 className="mt-6 font-display text-4xl uppercase tracking-wide">¡Pedido enviado!</h3>
            <p className="mt-2 text-brand-muted">Tu número de orden es</p>
            <p className="mt-1 font-mono text-2xl font-bold text-brand-orange">{success.summary.orderNumber}</p>
            <p className="mt-4 max-w-xs text-sm text-brand-muted">
              Termina de enviar el mensaje en WhatsApp para que el restaurante confirme tu pedido
              {success.summary.mode === "pickup" && success.summary.location ? ` en ${success.summary.location.name}` : ""}.
              {success.summary.mode === "shipping" && ` ${shippingConfig.paymentNote}`}
            </p>
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-white/40">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              {success.emailSent ? "Factura registrada y enviada al restaurante." : "Pedido registrado. Te confirmamos por WhatsApp."}
            </p>
            <a
              href={success.waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 font-bold uppercase tracking-wide text-black transition-all hover:bg-[#1FB855]"
            >
              <WhatsAppIcon className="h-5 w-5" /> Abrir WhatsApp de nuevo
            </a>
            <button type="button" onClick={closeCart} className="mt-3 h-12 w-full rounded-full border border-white/20 font-bold uppercase tracking-wide text-white hover:border-brand-orange hover:text-brand-orange">
              Seguir viendo el menú
            </button>
          </div>
        ) : lines.length === 0 ? (
          /* ---------- Vacío ---------- */
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <ShoppingBag className="h-14 w-14 text-white/15" aria-hidden="true" />
            <p className="mt-4 font-display text-3xl uppercase tracking-wide">Tu carrito está vacío</p>
            <p className="mt-2 text-sm text-brand-muted">Agrega un Perro Jeank y nuestras salsas de la casa. 🌭</p>
            <a href="#menu" onClick={closeCart} className="mt-6 inline-flex h-12 items-center rounded-full bg-brand-orange px-6 font-bold uppercase tracking-wide text-black hover:bg-brand-orange-dark">
              Ver menú
            </a>
          </div>
        ) : (
          /* ---------- Carrito + checkout ---------- */
          <>
            <div className="flex-1 overflow-y-auto overscroll-contain">
              {/* Productos */}
              <ul className="divide-y divide-white/5 px-5">
                {lines.map((l) => (
                  <li key={l.key} className="py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-bold leading-tight text-white">{l.name}</p>
                        {l.optionLabels.length > 0 && <p className="mt-1 text-xs leading-relaxed text-brand-muted">{l.optionLabels.join(" · ")}</p>}
                        <LineNote lineKey={l.key} notes={l.notes} onSave={cart.updateNotes} />
                      </div>
                      <p className="shrink-0 font-bold tabular-nums text-white">{formatPrice(l.lineTotal)}</p>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <QuantityStepper
                        size="sm"
                        trashAtOne
                        value={l.quantity}
                        max={shop.maxQuantityPerLine}
                        onIncrement={() => cart.increment(l.key)}
                        onDecrement={() => cart.decrement(l.key)}
                        label={l.name}
                      />
                      <span className="text-xs text-white/40 tabular-nums">{formatPrice(l.unitPrice)} c/u</span>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="space-y-6 border-t border-white/5 bg-brand-black/30 px-5 py-6">
                {/* Modalidad */}
                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-widest text-brand-muted">¿Cómo lo quieres?</p>
                  <div role="radiogroup" aria-label="Modalidad del pedido" className={cn("grid gap-1 rounded-full border border-white/10 bg-brand-black p-1.5", shippingConfig.enabled ? "grid-cols-3" : "grid-cols-2")}>
                    {([
                      { id: "pickup", label: "Pickup", Icon: Store },
                      { id: "delivery", label: "Delivery", Icon: Bike },
                      { id: "shipping", label: "Envío USA", Icon: Truck },
                    ] as const)
                      .filter((o) => o.id === "pickup" || (o.id === "delivery" ? shop.delivery.enabled : shippingConfig.enabled))
                      .map(({ id, label, Icon }) => (
                        <button
                          key={id}
                          type="button"
                          role="radio"
                          aria-checked={mode === id}
                          onClick={() => setMode(id)}
                          className={cn(
                            "flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-1 text-xs font-bold uppercase tracking-wide transition-all min-[400px]:text-sm",
                            mode === id ? "bg-brand-orange text-black" : "text-brand-muted hover:text-white",
                          )}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" /> {label}
                        </button>
                      ))}
                  </div>
                </div>

                {/* Pickup: sede */}
                {mode === "pickup" ? (
                  <div>
                    <p className="mb-2 text-xs font-bold uppercase tracking-widest text-brand-muted">Sede en Orlando</p>
                    <div role="radiogroup" aria-label="Sede para recoger" id="checkout-location" tabIndex={-1} className="grid gap-2">
                      {locations.map((loc) => {
                        const st = now ? getOpenStatus(loc.hours, now) : null;
                        const on = loc.id === locationId;
                        return (
                          <button
                            key={loc.id}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            onClick={() => setLocationId(loc.id)}
                            className={cn(
                              "flex items-start gap-3 rounded-2xl border p-4 text-left transition-colors",
                              on ? "border-brand-orange bg-brand-orange/10" : "border-white/10 bg-brand-black hover:border-white/25",
                            )}
                          >
                            <span className={cn("mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2", on ? "border-brand-orange" : "border-white/30")} aria-hidden="true">
                              {on && <span className="h-2.5 w-2.5 rounded-full bg-brand-orange" />}
                            </span>
                            <span className="min-w-0">
                              <span className="block font-bold text-white">{loc.name}</span>
                              <span className="mt-0.5 flex gap-1 text-xs text-brand-muted">
                                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> {fullAddress(loc)}
                              </span>
                              {st && (
                                <span className={cn("mt-1.5 inline-block text-[11px] font-bold uppercase tracking-wider", st.isOpen ? (st.closingSoon ? "text-amber-400" : "text-emerald-400") : "text-red-400")}>
                                  ● {st.label}
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {errors.location && <p className="mt-1 text-sm text-red-400">{errors.location}</p>}
                    {locationStatus && !locationStatus.isOpen && (
                      <p className="mt-3 flex gap-2 rounded-xl bg-amber-500/10 px-3 py-2.5 text-xs text-amber-300">
                        <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        Esta sede está cerrada ahora. Puedes enviar el pedido y te lo confirmamos por WhatsApp cuando abra.
                      </p>
                    )}
                  </div>
                ) : mode === "shipping" ? (
                  <div className="space-y-3">
                    <p className="text-xs font-bold uppercase tracking-widest text-brand-muted">Envío nacional de salsas</p>
                    {nonShippableLines.length > 0 && (
                      <div className="rounded-xl bg-amber-500/10 px-3 py-3 text-xs text-amber-300">
                        <p className="flex gap-2">
                          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>
                            {nonShippableLines.map((l) => l.name).join(", ")} {nonShippableLines.length === 1 ? "no se puede" : "no se pueden"} enviar por
                            paquetería. Solo enviamos salsas en frasco.
                          </span>
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2 pl-6">
                          <button type="button" onClick={removeNonShippable} className="rounded-full bg-amber-400 px-3 py-1.5 font-bold uppercase tracking-wide text-black hover:bg-amber-300">
                            Quitarlos del carrito
                          </button>
                          <button type="button" onClick={() => setMode("pickup")} className="rounded-full border border-amber-400/50 px-3 py-1.5 font-bold uppercase tracking-wide hover:bg-amber-400/10">
                            Mejor Pickup
                          </button>
                        </div>
                      </div>
                    )}
                    {shippableLines.length === 0 && (
                      <a href="#salsas" onClick={closeCart} className="block rounded-xl border border-dashed border-brand-orange/40 px-3 py-3 text-center text-sm font-semibold text-brand-orange hover:bg-brand-orange/5">
                        Ver salsas en frasco para enviar →
                      </a>
                    )}
                    <ShippingCalculator variant="compact" idPrefix="cart-ship" errors={{ address: errors.address, city: errors.city, state: errors.state, zip: errors.zip }} />
                    {errors.shipping && <p className="text-sm text-red-400">{errors.shipping}</p>}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Field id="checkout-address" label="Dirección de entrega" error={errors.address}>
                      <input
                        id="checkout-address"
                        value={customer.address}
                        onChange={(e) => { updateCustomer({ address: e.target.value }); setErrors((x) => ({ ...x, address: undefined })); }}
                        autoComplete="street-address"
                        placeholder="Calle, número, apto, ZIP"
                        aria-invalid={!!errors.address}
                        className={inputCls(!!errors.address)}
                      />
                    </Field>
                    <p className="text-xs text-brand-muted">{shop.delivery.note}</p>
                    <p className="text-xs text-white/40">
                      ¿Prefieres una app?{" "}
                      {deliveryPlatforms.map((p, i) => (
                        <span key={p.id}>
                          {i > 0 && " · "}
                          <a href={p.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-orange hover:underline">{p.name}</a>
                        </span>
                      ))}
                    </p>
                  </div>
                )}

                {/* Datos del cliente */}
                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-widest text-brand-muted">Tus datos</p>
                  <Field id="checkout-name" label="Nombre" error={errors.name}>
                    <input
                      id="checkout-name"
                      value={customer.name}
                      onChange={(e) => { updateCustomer({ name: e.target.value }); setErrors((x) => ({ ...x, name: undefined })); }}
                      autoComplete="name"
                      placeholder="Tu nombre"
                      aria-invalid={!!errors.name}
                      className={inputCls(!!errors.name)}
                    />
                  </Field>
                  <Field id="checkout-phone" label="Teléfono / WhatsApp" error={errors.phone}>
                    <input
                      id="checkout-phone"
                      type="tel"
                      inputMode="tel"
                      value={customer.phone}
                      onChange={(e) => { updateCustomer({ phone: formatPhone(e.target.value) }); setErrors((x) => ({ ...x, phone: undefined })); }}
                      autoComplete="tel"
                      placeholder="(407) 555-0123"
                      aria-invalid={!!errors.phone}
                      className={inputCls(!!errors.phone)}
                    />
                  </Field>
                  <Field id="checkout-email" label="Correo" optional error={errors.email}>
                    <input
                      id="checkout-email"
                      type="email"
                      inputMode="email"
                      value={customer.email}
                      onChange={(e) => { updateCustomer({ email: e.target.value }); setErrors((x) => ({ ...x, email: undefined })); }}
                      autoComplete="email"
                      placeholder="tu@email.com"
                      aria-invalid={!!errors.email}
                      className={inputCls(!!errors.email)}
                    />
                  </Field>
                  <Field id="checkout-notes" label="Notas del pedido" optional>
                    <textarea
                      id="checkout-notes"
                      rows={2}
                      maxLength={500}
                      value={customer.notes}
                      onChange={(e) => updateCustomer({ notes: e.target.value })}
                      placeholder={mode === "delivery" ? "Ej: portón negro, timbre no funciona" : mode === "shipping" ? "Ej: es un regalo, dejar en recepción" : "Ej: llego en 20 minutos"}
                      className="w-full resize-none rounded-xl border border-white/10 bg-brand-black px-4 py-3 text-base text-white placeholder:text-white/30 focus:border-brand-orange focus:outline-none"
                    />
                  </Field>
                  {/* Campo trampa anti-bots (invisible para personas) */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    className="hidden"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>

            {/* Totales + confirmar */}
            <footer className="shrink-0 border-t border-white/10 bg-brand-black px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
              <dl className="space-y-1 text-sm">
                <div className="flex justify-between text-brand-muted">
                  <dt>Subtotal</dt>
                  <dd className="tabular-nums">{formatPrice(totals.subtotal)}</dd>
                </div>
                <div className="flex justify-between text-brand-muted">
                  <dt>{totals.taxRate > 0 ? shop.taxLabel : "Impuesto (no aplica fuera de FL)"}</dt>
                  <dd className="tabular-nums">{formatPrice(totals.tax)}</dd>
                </div>
                {mode === "shipping" && (
                  <div className="flex justify-between text-brand-muted">
                    <dt>Envío</dt>
                    <dd className="tabular-nums">
                      {shippingQuote ? (shippingQuote.fee === 0 ? <span className="font-bold text-emerald-400">GRATIS</span> : formatPrice(shippingQuote.fee)) : "Calcula el envío"}
                    </dd>
                  </div>
                )}
                {mode === "delivery" && (
                  <div className="flex justify-between text-brand-muted">
                    <dt>Domicilio</dt>
                    <dd className="tabular-nums">{totals.deliveryFee > 0 ? formatPrice(totals.deliveryFee) : "Por confirmar"}</dd>
                  </div>
                )}
                <div className="flex items-baseline justify-between pt-1">
                  <dt className="font-display text-2xl uppercase tracking-wide text-white">Total</dt>
                  <dd className="font-display text-3xl tabular-nums text-brand-orange">{formatPrice(totals.total)}</dd>
                </div>
              </dl>

              {formError && (
                <p className="mt-3 rounded-lg bg-brand-red/10 px-3 py-2 text-sm text-red-300" role="alert">
                  {formError}
                </p>
              )}

              <button
                type="button"
                onClick={confirmOrder}
                disabled={submitting}
                className="mt-4 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-brand-orange font-bold uppercase tracking-wide text-black shadow-[0_8px_30px_-8px_rgba(249,115,22,0.6)] transition-all hover:bg-brand-orange-dark active:scale-[0.98] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Enviando pedido…
                  </>
                ) : (
                  <>
                    <WhatsAppIcon className="h-5 w-5" /> Confirmar pedido
                  </>
                )}
              </button>
              <p className="mt-2 text-center text-[11px] leading-snug text-white/40">
                {mode === "shipping"
                  ? `Se abrirá WhatsApp con tu pedido. ${shippingConfig.paymentNote}`
                  : "Se abrirá WhatsApp con tu pedido para el restaurante. Pagas al recoger o al recibir."}
              </p>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}

