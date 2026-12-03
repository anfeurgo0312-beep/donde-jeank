"use client";

import { useEffect, useState } from "react";
import { Bike, Menu, Phone, X } from "lucide-react";
import { contact, navLinks, socials } from "@/data/restaurant";
import { YouTubeIcon } from "@/components/icons/SocialIcons";
import CartButton from "@/components/cart/CartButton";
import Logo from "@/components/ui/Logo";
import ButtonLink from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");

  // Fondo sólido al hacer scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Resalta la sección visible
  useEffect(() => {
    const ids = navLinks.map((l) => l.href.slice(1));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  // Bloquea scroll del body con el menú móvil abierto
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-all duration-300",
        scrolled || open
          ? "border-b border-white/5 bg-brand-black/90 backdrop-blur-xl"
          : "bg-transparent",
      )}
    >
      <div className="flag-stripe h-1 w-full opacity-80" aria-hidden="true" />
      <nav className="container flex h-16 items-center justify-between lg:h-20" aria-label="Principal">
        <a href="#inicio" aria-label="Donde Jeank Fast Food — Inicio" onClick={() => setOpen(false)}>
          <Logo />
        </a>

        {/* Desktop */}
        <ul className="hidden items-center gap-1 xl:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className={cn(
                  "rounded-full px-3 py-2 text-sm font-semibold uppercase tracking-wide transition-colors",
                  active === link.href ? "text-brand-orange" : "text-brand-muted hover:text-white",
                )}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <a
            href={socials.youtube.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`YouTube ${socials.youtube.handle}`}
            className="hidden h-10 w-10 place-items-center rounded-full text-brand-muted transition-colors hover:text-[#FF0000] sm:grid"
          >
            <YouTubeIcon className="h-5 w-5" />
          </a>
          <a
            href={contact.phoneHref}
            className="hidden items-center gap-2 text-sm font-semibold text-brand-muted transition-colors hover:text-white md:flex xl:hidden 2xl:flex"
          >
            <Phone className="h-4 w-4 text-brand-orange" aria-hidden="true" />
            {contact.phoneDisplay}
          </a>
          <ButtonLink href="#delivery" size="sm" className="hidden sm:inline-flex">
            <Bike className="h-4 w-4" aria-hidden="true" />
            Pedir por Delivery
          </ButtonLink>
          <CartButton />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-full border border-white/10 text-white xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile */}
      <div
        id="mobile-menu"
        className={cn(
          "fixed inset-x-0 bottom-0 top-[68px] overflow-y-auto bg-brand-black/98 pb-10 backdrop-blur-xl transition-all duration-300 lg:top-[84px] xl:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <ul className="container flex flex-col gap-1 pt-6">
          {navLinks.map((link, i) => (
            <li key={link.href} style={{ transitionDelay: open ? `${i * 40}ms` : "0ms" }}
              className={cn("transition-all duration-300", open ? "translate-x-0 opacity-100" : "-translate-x-4 opacity-0")}>
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                className="block border-b border-white/5 py-4 font-display text-4xl uppercase tracking-wide text-white hover:text-brand-orange"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="container mt-8 flex flex-col gap-3">
          <ButtonLink href="#delivery" size="lg" onClick={() => setOpen(false)}>
            <Bike className="h-5 w-5" aria-hidden="true" /> Pedir por Delivery
          </ButtonLink>
          <ButtonLink href={contact.phoneHref} variant="outline" size="lg">
            <Phone className="h-5 w-5" aria-hidden="true" /> {contact.phoneDisplay}
          </ButtonLink>
          <ButtonLink href={socials.youtube.url} external variant="outline" size="lg" onClick={() => setOpen(false)}>
            <YouTubeIcon className="h-5 w-5 text-[#FF0000]" /> Ver canal de YouTube
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}
