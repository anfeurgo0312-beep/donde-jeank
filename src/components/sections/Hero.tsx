"use client";

import Image from "next/image";
import { MapPin, Star } from "lucide-react";
import { brand, deliveryPlatforms, googleReviews } from "@/data/restaurant";
import { useLanguage } from "@/i18n/LanguageContext";
import ButtonLink from "@/components/ui/Button";
import FallbackImage from "@/components/ui/FallbackImage";
import { heroPhotos } from "@/data/images";
import { FaceMark, SealMark } from "@/components/ui/Logo";

export default function Hero() {
  const { t, tr } = useLanguage();
  const words = t.hero.marquee;

  return (
    <section id="inicio" className="relative -mt-[68px] overflow-hidden pt-[68px] lg:-mt-[84px] lg:pt-[84px]">
      {/* Fondo */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="grain absolute inset-0 bg-grain opacity-60" />
        <div className="absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-brand-orange/25 blur-[120px]" />
        <div className="absolute -bottom-40 -left-32 h-[420px] w-[420px] rounded-full bg-brand-orange-dark/20 blur-[120px]" />
      </div>

      <div className="container relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
        {/* Texto */}
        <div>
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-orange/40 bg-brand-orange/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-orange" aria-hidden="true" />
            {brand.badge}
          </span>

          {/* Wordmark oficial; el texto queda para buscadores y lectores de pantalla */}
          <h1 className="relative">
            <span className="sr-only">{brand.fullName}</span>
            <Image
              src={brand.logos.wordmarkFlag}
              alt=""
              aria-hidden="true"
              width={860}
              height={558}
              priority
              sizes="(min-width: 1024px) 560px, 90vw"
              className="h-auto w-full max-w-[34rem] drop-shadow-glow-lg motion-safe:animate-float"
            />
          </h1>

          {/* Slogan con trazo de pincel "Fast Food" (acento de marca) */}
          <p className="mt-8 text-3xl sm:text-4xl">
            <span className="title-accent">{tr(brand.tagline)}</span>
          </p>
          <p className="mt-4 max-w-lg text-lg text-brand-muted sm:text-xl">{t.hero.lead}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {deliveryPlatforms.map((p) => (
              <ButtonLink key={p.id} href={p.url} external size="lg" variant={p.id === "doordash" ? "primary" : "outline"}>
                {t.common.orderOn(p.name)}
              </ButtonLink>
            ))}
            <ButtonLink href="#ubicaciones" size="lg" variant="ghost" className="sm:px-3">
              <MapPin className="h-5 w-5 text-brand-orange" aria-hidden="true" /> {t.hero.seeLocations}
            </ButtonLink>
          </div>

          {googleReviews.totalReviews > 0 && (
            <div className="mt-8 flex items-center gap-3 text-sm text-brand-muted">
              <div className="flex" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-brand-orange text-brand-orange" />
                ))}
              </div>
              <span>
                <strong className="text-white">{googleReviews.rating}</strong> {t.hero.onGoogle} · {googleReviews.totalReviews}+ {t.hero.reviews}
              </span>
            </div>
          )}
        </div>

        {/* Imagen hero + sello */}
        <div className="relative">
          <div className="absolute -inset-3 rotate-2 rounded-[2rem] bg-fire opacity-80" aria-hidden="true" />
          {/* Foto real: /images/hero.jpg con respaldo automático (src/data/images.ts → heroPhotos) */}
          <div className="relative aspect-[4/5] -rotate-1 overflow-hidden rounded-[1.75rem] border border-white/10 bg-brand-surface sm:aspect-square lg:aspect-[4/5]">
            <FallbackImage sources={heroPhotos} alt={t.hero.photoAlt} priority sizes="(min-width: 1024px) 40vw, 100vw" />
          </div>
          {/* Sello oficial que se balancea */}
          <div className="absolute -right-3 -top-6 w-28 rounded-full bg-brand-black/85 p-1.5 shadow-2xl ring-2 ring-brand-orange/60 backdrop-blur sm:-right-6 sm:w-36">
            <SealMark animate="sway" className="w-full" sizes="144px" />
          </div>
          <div className="absolute -bottom-5 -left-3 rotate-[-4deg] rounded-xl bg-white px-4 py-3 text-black shadow-2xl sm:-left-6">
            <p className="font-display text-3xl leading-none">EST. {brand.since}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-brand-orange-dark">Original Recipe</p>
          </div>
        </div>
      </div>

      {/* Marquee con el rostro de la marca como separador */}
      <div className="relative border-y border-white/10 bg-brand-orange py-3 text-black">
        <div className="flex w-max animate-marquee whitespace-nowrap" aria-hidden="true">
          {[...words, ...words, ...words, ...words].map((w, i) => (
            <span key={i} className="mx-5 flex items-center gap-5 font-display text-2xl uppercase tracking-wider">
              {w}
              <FaceMark className="h-7 brightness-0" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
