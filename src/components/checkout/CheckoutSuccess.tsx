"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2, Clock, Loader2, Mail, RotateCcw, UtensilsCrossed } from "lucide-react";
import type { CheckoutConfirmResponse, OrderSummary } from "@/types";
import { contact, shippingConfig } from "@/data/restaurant";
import { lineLabels } from "@/lib/cart";
import { shortOrderFromStripeId, whatsappOrderUrl } from "@/lib/order";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/i18n/LanguageContext";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import ButtonLink from "@/components/ui/Button";
import CheckoutShell from "./CheckoutShell";

type State =
  | { kind: "loading" }
  | { kind: "paid"; summary?: OrderSummary; emailSent: boolean }
  | { kind: "unpaid" }
  | { kind: "error" };

/**
 * /checkout/success?session_id=cs_…
 * Confirma el pago en el servidor (que consulta a Stripe), vacía el carrito
 * y muestra el pedido pagado.
 */
export default function CheckoutSuccess() {
  const params = useSearchParams();
  const sessionId = params.get("session_id") ?? "";
  const { t, tr, lang } = useLanguage();
  const C = t.checkout;
  const { clearCart, closeCart } = useCart();
  const [state, setState] = useState<State>({ kind: "loading" });
  const cleared = useRef(false);

  const check = useCallback(async () => {
    if (!sessionId) {
      setState({ kind: "error" });
      return;
    }
    setState({ kind: "loading" });
    try {
      const res = await fetch(`/api/checkout/confirm?session_id=${encodeURIComponent(sessionId)}`, { cache: "no-store" });
      const data = (await res.json()) as CheckoutConfirmResponse;
      if (!data.ok) setState({ kind: "error" });
      else if (data.status === "paid") setState({ kind: "paid", summary: data.summary, emailSent: Boolean(data.emailSent) });
      else setState({ kind: "unpaid" });
    } catch {
      setState({ kind: "error" });
    }
  }, [sessionId]);

  useEffect(() => {
    void check();
  }, [check]);

  // Pago confirmado → se vacía el carrito una sola vez
  useEffect(() => {
    if (state.kind === "paid" && !cleared.current) {
      cleared.current = true;
      clearCart();
      closeCart();
    }
  }, [state.kind, clearCart, closeCart]);

  if (state.kind === "loading") {
    return (
      <CheckoutShell>
        <div role="status" aria-live="polite" className="py-10">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-brand-orange" aria-hidden="true" />
          <p className="mt-5 text-brand-muted">{C.checking}</p>
        </div>
      </CheckoutShell>
    );
  }

  if (state.kind !== "paid") {
    const unpaid = state.kind === "unpaid";
    return (
      <CheckoutShell>
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-amber-400/15">
          {unpaid ? <Clock className="h-10 w-10 text-amber-300" aria-hidden="true" /> : <AlertTriangle className="h-10 w-10 text-amber-300" aria-hidden="true" />}
        </span>
        <h1 className="mt-6 font-display text-4xl uppercase tracking-wide">{unpaid ? C.unpaidTitle : C.errorTitle}</h1>
        <p className="mt-3 text-brand-muted">{unpaid ? C.unpaidText : C.errorText}</p>
        <div className="mt-8 grid gap-3">
          {sessionId && (
            <button
              type="button"
              onClick={() => void check()}
              className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-brand-orange font-bold uppercase tracking-wide text-black hover:bg-brand-orange-dark"
            >
              <RotateCcw className="h-5 w-5" aria-hidden="true" /> {C.retry}
            </button>
          )}
          <ButtonLink href={contact.whatsappUrl(C.waCancel)} external variant="whatsapp" size="lg">
            <WhatsAppIcon className="h-5 w-5" /> {C.whatsapp}
          </ButtonLink>
          <ButtonLink href="/#menu" variant="outline" size="lg">
            <UtensilsCrossed className="h-5 w-5" aria-hidden="true" /> {C.backToMenu}
          </ButtonLink>
        </div>
      </CheckoutShell>
    );
  }

  const s = state.summary;
  const nextStep = !s
    ? ""
    : s.mode === "pickup" && s.location
      ? C.successPickup(tr(s.location.name))
      : s.mode === "shipping"
        ? C.successShipping
        : C.successDelivery;

  return (
    <CheckoutShell>
      <div role="status" aria-live="polite">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald-400">{C.successEyebrow}</p>
        <span className="mx-auto mt-4 grid h-20 w-20 place-items-center rounded-full bg-emerald-500/15">
          <CheckCircle2 className="h-10 w-10 text-emerald-400" aria-hidden="true" />
        </span>
        <h1 className="mt-6 font-display text-5xl uppercase tracking-wide">
          <span className="title-accent text-gradient-fire">{C.successTitle}</span>
        </h1>
        {/* Número de orden CORTO (DJ-8A4F2C); nunca se muestra el id largo de Stripe */}
        <p className="mt-4 text-brand-muted">{C.successNumber}</p>
        <p className="mt-1 font-mono text-3xl font-bold tracking-wider text-brand-orange">{s?.orderNumber ?? shortOrderFromStripeId(sessionId)}</p>
        {s && (
          <>
            {s.payment && <p className="mt-3 font-semibold text-white">{C.successPaid(formatPrice(s.payment.amount))}</p>}
            <p className="mx-auto mt-2 max-w-sm text-sm text-brand-muted">{nextStep}</p>
          </>
        )}
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-white/40">
          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
          {state.emailSent ? C.successEmail : C.successEmailPending} {s?.customer.email ? C.receipt : ""}
        </p>
      </div>

      {s && s.lines.length > 0 && (
        <div className="mt-8 rounded-2xl border border-white/10 bg-brand-black/60 p-5 text-left">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-muted">{C.summaryTitle}</p>
          <ul className="mt-3 divide-y divide-white/5">
            {s.lines.map((l) => {
              const labels = lineLabels(l, lang);
              return (
                <li key={l.key} className="flex justify-between gap-3 py-2.5 text-sm">
                  <span className="min-w-0">
                    <span className="font-semibold text-white">{l.quantity}× {labels.name}</span>
                    {labels.options.length > 0 && <span className="block text-xs text-brand-muted">{labels.options.join(" · ")}</span>}
                  </span>
                  <span className="shrink-0 tabular-nums text-white">{formatPrice(l.lineTotal)}</span>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 flex items-baseline justify-between border-t border-white/10 pt-3">
            <span className="font-display text-xl uppercase tracking-wide">{C.total}</span>
            <span className="font-display text-2xl tabular-nums text-brand-orange">{formatPrice(s.payment?.amount ?? s.totals.total)}</span>
          </div>
          {s.mode === "shipping" && <p className="mt-3 text-xs text-brand-muted">{tr(shippingConfig.dispatchNote)}</p>}
        </div>
      )}

      <div className="mt-8 grid gap-3">
        <ButtonLink href={s ? whatsappOrderUrl(s) : contact.whatsappUrl(C.waCancel)} external variant="whatsapp" size="lg">
          <WhatsAppIcon className="h-5 w-5" /> {s ? C.sendReceipt : C.whatsapp}
        </ButtonLink>
        <ButtonLink href="/#menu" variant="outline" size="lg">
          <UtensilsCrossed className="h-5 w-5" aria-hidden="true" /> {C.backToMenu}
        </ButtonLink>
      </div>
    </CheckoutShell>
  );
}
