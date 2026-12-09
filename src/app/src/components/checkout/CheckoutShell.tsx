"use client";

import Link from "next/link";
import Logo from "@/components/ui/Logo";
import LanguageSwitcher from "@/components/ui/LanguageSwitcher";

/** Marco simple para las páginas de retorno de Stripe (éxito / cancelado). */
export default function CheckoutShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[100svh] flex-col bg-brand-black">
      <div className="flag-stripe h-1 w-full shrink-0" aria-hidden="true" />
      <header className="border-b border-white/5">
        <div className="container flex h-20 items-center justify-between">
          <Link href="/" aria-label="Donde Jeank">
            <Logo />
          </Link>
          <LanguageSwitcher />
        </div>
      </header>
      <main className="container flex flex-1 items-start justify-center py-12 sm:py-16">
        <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-brand-surface p-7 text-center shadow-2xl sm:p-10">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-brand-orange/20 blur-[90px]" aria-hidden="true" />
          <div className="relative">{children}</div>
        </div>
      </main>
    </div>
  );
}
