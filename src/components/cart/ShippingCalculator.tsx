"use client";

import { useEffect, useState } from "react";
import { Calculator, Loader2, PackageCheck, Snowflake, Truck } from "lucide-react";
import { shippingConfig } from "@/data/restaurant";
import { computeTotals } from "@/lib/cart";
import { amountToFreeShipping, etaLabel, US_STATES } from "@/lib/shipping";
import { cn, formatPrice } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/i18n/LanguageContext";

const inputCls =
  "h-12 w-full rounded-xl border border-white/10 bg-brand-black px-4 text-base text-white placeholder:text-white/30 transition-colors focus:border-brand-orange focus:outline-none";

type Props = {
  /** "full": sección de salsas (con desglose y botón de pedir) · "compact": dentro del carrito */
  variant?: "full" | "compact";
  /** Prefijo de ids para que no se repitan si hay dos calculadoras montadas */
  idPrefix: string;
  /** Errores de validación del checkout (solo compact) */
  errors?: Partial<Record<"address" | "city" | "state" | "zip", string>>;
};

export default function ShippingCalculator({ variant = "full", idPrefix, errors = {} }: Props) {
  const {
    customer, updateCustomer, shippableLines, nonShippableLines, sauceSubtotal,
    shippingQuote, shippingStatus, shippingError, requestShippingQuote, setMode, openCart,
  } = useCart();
  const { t, tr, lang } = useLanguage();
  const S = t.shipping;
  const [touched, setTouched] = useState(false);
  const compact = variant === "compact";
  const loading = shippingStatus === "loading";
  const noSauces = shippableLines.length === 0;

  // Al cambiar el destino se oculta el error anterior
  useEffect(() => setTouched(false), [customer.state, customer.zip]);

  const sauceTotals = computeTotals(shippableLines, "shipping", { shippingFee: shippingQuote?.fee, shipToState: customer.state });
  const missingForFree = amountToFreeShipping(sauceSubtotal, customer.state);
  const sauceCount = shippableLines.reduce((n, l) => n + l.quantity, 0);

  const calculate = async () => {
    setTouched(true);
    await requestShippingQuote();
  };

  const orderWithShipping = () => {
    setMode("shipping");
    openCart();
  };

  const field = (key: "address" | "city", label: string, placeholder: string, autoComplete: string) => (
    <div className={key === "address" ? "sm:col-span-2" : undefined}>
      <label htmlFor={`${idPrefix}-${key}`} className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-brand-muted">
        {label}
      </label>
      <input
        id={`${idPrefix}-${key}`}
        value={customer[key]}
        onChange={(e) => updateCustomer(key === "address" ? { address: e.target.value } : { city: e.target.value })}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={!!errors[key]}
        className={cn(inputCls, errors[key] && "border-brand-red")}
      />
      {errors[key] && <p className="mt-1 text-sm text-red-400">{errors[key]}</p>}
    </div>
  );

  return (
    <div className={cn(!compact && "rounded-3xl border border-white/10 bg-brand-surface p-6 sm:p-8")}>
      {!compact && (
        <div className="mb-6 flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-orange/15 text-brand-orange">
            <Calculator className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-display text-3xl uppercase leading-none tracking-wide sm:text-4xl">{S.title}</h3>
            <p className="mt-1.5 text-sm text-brand-muted">{S.subtitle}</p>
          </div>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {field("address", S.address, S.addressPh, "street-address")}
        {field("city", S.city, S.cityPh, "address-level2")}
        <div className="grid grid-cols-[1fr_7.5rem] gap-3 sm:col-span-1">
          <div>
            <label htmlFor={`${idPrefix}-state`} className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-brand-muted">
              {S.state}
            </label>
            <select
              id={`${idPrefix}-state`}
              value={customer.state}
              onChange={(e) => updateCustomer({ state: e.target.value })}
              autoComplete="address-level1"
              aria-invalid={!!errors.state}
              className={cn(inputCls, "appearance-none pr-8", !customer.state && "text-white/40", errors.state && "border-brand-red")}
            >
              <option value="">{S.choose}</option>
              {US_STATES.map(([code, name]) => (
                <option key={code} value={code} className="text-black">
                  {code} — {name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${idPrefix}-zip`} className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-brand-muted">
              ZIP
            </label>
            <input
              id={`${idPrefix}-zip`}
              value={customer.zip}
              onChange={(e) => updateCustomer({ zip: e.target.value.replace(/[^\d-]/g, "").slice(0, 10) })}
              onKeyDown={(e) => e.key === "Enter" && void calculate()}
              inputMode="numeric"
              autoComplete="postal-code"
              placeholder="32837"
              aria-invalid={!!errors.zip}
              className={cn(inputCls, "px-3", errors.zip && "border-brand-red")}
            />
          </div>
        </div>
      </div>
      {(errors.state || errors.zip) && <p className="mt-1 text-sm text-red-400">{errors.state ?? errors.zip}</p>}

      {/* Botón calcular (se oculta si ya hay cotización vigente en el carrito) */}
      {!(compact && shippingQuote) && (
        <button
          type="button"
          onClick={calculate}
          disabled={loading || noSauces}
          className={cn(
            "mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full font-bold uppercase tracking-wide transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50",
            compact ? "border border-brand-orange text-brand-orange hover:bg-brand-orange hover:text-black" : "bg-brand-orange text-black hover:bg-brand-orange-dark",
          )}
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Truck className="h-5 w-5" aria-hidden="true" />}
          {loading ? S.calculating : shippingQuote ? S.recalculate : S.calculate}
        </button>
      )}

      <div aria-live="polite">
        {noSauces && (
          <p className="mt-3 text-center text-sm text-brand-muted">
            {S.needSauce}
          </p>
        )}
        {touched && shippingStatus === "error" && shippingError && (
          <p className="mt-3 rounded-lg bg-brand-red/10 px-3 py-2 text-sm text-red-300" role="alert">
            {shippingError}
          </p>
        )}

        {/* Resultado compacto (carrito) */}
        {compact && shippingQuote && (
          <div className="mt-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-sm">
            <p className="flex items-center justify-between gap-3 font-bold text-white">
              <span className="flex items-center gap-2">
                <PackageCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                {S.shipTo(`${shippingQuote.state} ${shippingQuote.zip}`)}
              </span>
              <span className="text-emerald-400">{shippingQuote.fee === 0 ? S.free : formatPrice(shippingQuote.fee)}</span>
            </p>
            <p className="mt-1 text-xs text-brand-muted">
              {tr(shippingQuote.zoneLabel)} · {shippingQuote.weightLb} lb · {etaLabel(shippingQuote.etaDays, lang)}
              {shippingQuote.coldPackFee > 0 && ` · ${S.coldIncluded}`}
            </p>
          </div>
        )}

        {/* Resultado completo (sección de salsas) */}
        {!compact && shippingQuote && (
          <div className="mt-6 rounded-2xl border border-white/10 bg-brand-black/60 p-5">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between text-brand-muted">
                <dt>{S.subtotal(sauceCount)}</dt>
                <dd className="tabular-nums text-white">{formatPrice(sauceTotals.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-3 text-brand-muted">
                <dt>
                  {S.shipTo(`${shippingQuote.state} ${shippingQuote.zip}`)}
                  <span className="block text-xs text-white/40">
                    {tr(shippingQuote.zoneLabel)} · {shippingQuote.weightLb} lb · {etaLabel(shippingQuote.etaDays, lang)}
                  </span>
                </dt>
                <dd className="tabular-nums text-white">
                  {shippingQuote.freeShippingApplied ? (
                    <>
                      <s className="mr-1.5 text-white/40">{formatPrice(shippingQuote.baseFee)}</s>
                      <span className="font-bold text-emerald-400">{S.free}</span>
                    </>
                  ) : (
                    formatPrice(shippingQuote.fee)
                  )}
                </dd>
              </div>
              <div className="flex justify-between text-brand-muted">
                <dt>{sauceTotals.taxRate > 0 ? S.taxFl((sauceTotals.taxRate * 100).toFixed(1)) : S.taxNone}</dt>
                <dd className="tabular-nums text-white">{formatPrice(sauceTotals.tax)}</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-white/10 pt-3">
                <dt className="font-display text-2xl uppercase tracking-wide text-white">{S.total}</dt>
                <dd className="font-display text-3xl tabular-nums text-brand-orange">{formatPrice(sauceTotals.total)}</dd>
              </div>
            </dl>

            {shippingQuote.coldPackFee > 0 && (
              <p className="mt-4 flex items-start gap-2 text-xs text-sky-300">
                <Snowflake className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {S.coldNote(formatPrice(shippingQuote.coldPackFee))}
              </p>
            )}
            {missingForFree !== null && (
              <p className="mt-2 text-xs font-semibold text-brand-orange">
                {S.missingFree(formatPrice(missingForFree))}
              </p>
            )}
            {nonShippableLines.length > 0 && (
              <p className="mt-2 text-xs text-amber-300">
                {S.restaurantExcluded}
              </p>
            )}

            <button
              type="button"
              onClick={orderWithShipping}
              className="mt-5 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-brand-orange font-bold uppercase tracking-wide text-black shadow-[0_8px_30px_-8px_rgba(255,140,26,0.55)] transition-all hover:bg-brand-orange-dark active:scale-[0.98]"
            >
              <Truck className="h-5 w-5" aria-hidden="true" /> {S.orderWith(shippingQuote.state)}
            </button>
          </div>
        )}
      </div>

      {(!compact || shippingQuote) && (
        <p className="mt-4 text-xs leading-relaxed text-white/40">
          {tr(shippingConfig.dispatchNote)} {tr(shippingConfig.paymentNote)}
        </p>
      )}
    </div>
  );
}
