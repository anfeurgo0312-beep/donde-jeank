"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Bike, Menu, Phone, Stamp, X } from "lucide-react";
import { contact, loyaltyProgram, navLinks, socials } from "@/data/restaurant";
import { YouTubeIcon } from "@/components/icons/SocialIcons";
import CartButton from "@/components/cart/CartButton";
import Logo from "@/components/ui/Logo";
import ButtonLink from "@/components/ui/Button";
import { cn } from "@/lib/utils";

/** Ancho desde el que se muestra el menú de escritorio (Tailwind `xl`) */
const DESKTOP_BREAKPOINT = 1280;

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  const closeMenu = useCallback(() => setOpen(false), []);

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

  // Menú abierto: bloquea scroll del fondo, cierra con Escape y al pasar a escritorio
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    firstLinkRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onResize = () => window.innerWidth >= DESKTOP_BREAKPOINT && setOpen(false);

    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  /**
   * Navegación desde el menú móvil: primero cierra y desbloquea el scroll,
   * luego hace scroll a la sección (con overflow:hidden activo, iOS Safari
   * ignora el salto al ancla).
   */
  const goTo = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith("#")) return closeMenu();
    e.preventDefault();
    setOpen(false);
    document.body.style.overflow = "";
    requestAnimationFrame(() => {
      document.querySelector(href)?.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.pushState(null, "", href);
    });
  };

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 transition-colors duration-300",
          scrolled || open
            ? "border-b border-white/5 bg-brand-black/90 backdrop-blur-xl"
            : "bg-transparent",
        )}
      >
        <div className="flag-stripe h-1 w-full opacity-80" aria-hidden="true" />
        <nav className="container flex h-16 items-center justify-between lg:h-20" aria-label="Principal">
          <a href="#inicio" aria-label="Donde Jeank Fast Food — Inicio" onClick={closeMenu} className="shrink-0 whitespace-nowrap">
            <Logo />
          </a>

          {/* Desktop */}
          <ul className="hidden items-center gap-0.5 whitespace-nowrap xl:flex">
            {navLinks.map((link) =>
              link.href === "#club" ? (
                <li key={link.href} className="ml-1">
                  <a
                    href={loyaltyProgram.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-brand-orange/60 px-3 py-1.5 text-sm font-semibold uppercase tracking-wide text-brand-orange transition-colors hover:bg-brand-orange hover:text-black"
                  >
                    <Stamp className="h-4 w-4" aria-hidden="true" />
                    {loyaltyProgram.name}
                    <ArrowUpRight className="hidden h-3.5 w-3.5 2xl:block" aria-hidden="true" />
                    <span className="sr-only">(se abre en una pestaña nueva)</span>
                  </a>
                </li>
              ) : (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className={cn(
                      "rounded-full px-2.5 py-2 text-sm font-semibold uppercase tracking-wide transition-colors 2xl:px-3",
                      active === link.href ? "text-brand-orange" : "text-brand-muted hover:text-white",
                    )}
                  >
                    {link.label}
                  </a>
                </li>
              ),
            )}
          </ul>

          <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
            <a
              href={socials.youtube.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`YouTube ${socials.youtube.handle}`}
              className="hidden h-10 w-10 place-items-center rounded-full text-brand-muted transition-colors hover:text-[#FF0000] sm:grid xl:hidden 2xl:grid"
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
            {/* Al abrir el carrito se cierra el menú móvil para no apilar paneles */}
            <div onClickCapture={closeMenu}>
              <CartButton />
            </div>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="grid h-11 w-11 touch-manipulation place-items-center rounded-full border border-white/10 text-white transition-colors hover:border-brand-orange active:bg-white/10 xl:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
            >
              {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </nav>
      </header>

      {/*
        Menú móvil FUERA del <header>: el header usa backdrop-filter (blur), y eso
        convierte al header en el contenedor de cualquier hijo `position: fixed`.
        Dentro del header, el panel quedaba con 0 px de alto y no se veía.
      */}
      <div className="xl:hidden">
        {/* Fondo: tocar fuera cierra */}
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={closeMenu}
          className={cn(
            "fixed inset-0 z-[45] cursor-default bg-black/60 backdrop-blur-sm transition-opacity duration-300",
            open ? "opacity-100" : "pointer-events-none opacity-0",
          )}
        />

        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación"
          inert={!open}
          className={cn(
            "fixed inset-x-0 top-[68px] z-[46] max-h-[calc(100dvh-68px)] overflow-y-auto overscroll-contain border-b border-white/10 bg-brand-black/95 pb-8 shadow-2xl shadow-black/50 backdrop-blur-xl transition-all duration-300 ease-out lg:top-[84px] lg:max-h-[calc(100dvh-84px)]",
            open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-3 opacity-0",
          )}
        >
          <nav aria-label="Secciones">
            <ul className="container flex flex-col gap-1 pt-4">
              {navLinks.map((link, i) => (
                <li
                  key={link.href}
                  style={{ transitionDelay: open ? `${i * 40}ms` : "0ms" }}
                  className={cn("transition-all duration-300", open ? "translate-x-0 opacity-100" : "-translate-x-4 opacity-0")}
                >
                  <a
                    ref={i === 0 ? firstLinkRef : undefined}
                    href={link.href}
                    onClick={(e) => goTo(e, link.href)}
                    aria-current={active === link.href ? "true" : undefined}
                    className={cn(
                      "block border-b border-white/5 py-3.5 font-display text-4xl uppercase tracking-wide transition-colors hover:text-brand-orange",
                      active === link.href ? "text-brand-orange" : "text-white",
                    )}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="container mt-6 flex flex-col gap-3">
            <ButtonLink href="#delivery" size="lg" onClick={(e) => goTo(e, "#delivery")}>
              <Bike className="h-5 w-5" aria-hidden="true" /> Pedir por Delivery
            </ButtonLink>
            <a
              href={loyaltyProgram.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeMenu}
              className="inline-flex h-14 items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-brand-orange px-5 text-base font-bold uppercase tracking-wide text-brand-orange transition-colors hover:bg-brand-orange hover:text-black active:scale-[0.97]"
            >
              <Stamp className="h-5 w-5 shrink-0" aria-hidden="true" /> {loyaltyProgram.name} · Inscríbete
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="sr-only">(se abre en una pestaña nueva)</span>
            </a>
            <ButtonLink href={contact.phoneHref} variant="outline" size="lg" onClick={closeMenu}>
              <Phone className="h-5 w-5" aria-hidden="true" /> {contact.phoneDisplay}
            </ButtonLink>
            <ButtonLink href={socials.youtube.url} external variant="outline" size="lg" onClick={closeMenu}>
              <YouTubeIcon className="h-5 w-5 text-[#FF0000]" /> Ver canal de YouTube
            </ButtonLink>
          </div>
        </div>
      </div>
    </>
  );
}

