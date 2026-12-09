"use client";

import { useSearchParams } from "next/navigation";
import { ShoppingBag, UtensilsCrossed, XCircle } from "lucide-react";
import { contact } from "@/data/restaurant";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/i18n/LanguageContext";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import ButtonLink from "@/components/ui/Button";
import CheckoutShell from "./CheckoutShell";

/** /checkout/cancel?order=DJ-… — el cliente salió de Stripe sin pagar. El carrito se conserva. */
export default function CheckoutCancel() {
  const order = (useSearchParams().get("order") ?? "").replace(/[^A-Z0-9-]/gi, "").slice(0, 30);
  const { t } = useLanguage();
  const C = t.checkout;
  const { openCart, totals } = useCart();

  return (
    <CheckoutShell>
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-300">{C.cancelEyebrow}</p>
      <span className="mx-auto mt-4 grid h-20 w-20 place-items-center rounded-full bg-white/5">
        <XCircle className="h-10 w-10 text-brand-muted" aria-hidden="true" />
      </span>
      <h1 className="mt-6 font-display text-4xl uppercase tracking-wide sm:text-5xl">{C.cancelTitle}</h1>
      <p className="mx-auto mt-3 max-w-sm text-brand-muted">{C.cancelText}</p>
      {order && <p className="mt-3 font-mono text-sm text-white/40">{C.cancelOrder(order)}</p>}

      <div className="mt-8 grid gap-3">
        {totals.itemCount > 0 && (
          <button
            type="button"
            onClick={openCart}
            className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-brand-orange font-bold uppercase tracking-wide text-black shadow-glow hover:bg-brand-orange-dark"
          >
            <ShoppingBag className="h-5 w-5" aria-hidden="true" /> {C.openCart} ({totals.itemCount})
          </button>
        )}
        <ButtonLink href={contact.whatsappUrl(order ? C.waHelp(order) : C.waCancel)} external variant="whatsapp" size="lg">
          <WhatsAppIcon className="h-5 w-5" /> {C.whatsapp}
        </ButtonLink>
        <ButtonLink href="/#menu" variant="outline" size="lg">
          <UtensilsCrossed className="h-5 w-5" aria-hidden="true" /> {C.backToMenu}
        </ButtonLink>
      </div>
    </CheckoutShell>
  );
}
