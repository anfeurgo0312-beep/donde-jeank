import { MapPin, Star } from "lucide-react";
import { brand, deliveryPlatforms, googleReviews } from "@/data/restaurant";
import ButtonLink from "@/components/ui/Button";
import ImagePlaceholder from "@/components/ui/ImagePlaceholder";

const marqueeWords = ["Perros", "Salchipapas", "Hamburguesas", "Salsa de Piña", "Salsa Tártara", "Picadas", "Since 1994"];

export default function Hero() {
  return (
    <section id="inicio" className="relative -mt-[68px] overflow-hidden pt-[68px] lg:-mt-[84px] lg:pt-[84px]">
      {/* Fondo */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="grain absolute inset-0 bg-grain opacity-60" />
        <div className="absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-brand-orange/25 blur-[120px]" />
        <div className="absolute -bottom-40 -left-32 h-[420px] w-[420px] rounded-full bg-brand-red/20 blur-[120px]" />
      </div>

      <div className="container relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
        {/* Texto */}
        <div>
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-orange/40 bg-brand-orange/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-orange" aria-hidden="true" />
            {brand.badge}
          </span>

          <h1 className="font-display text-[4.5rem] uppercase leading-[0.85] tracking-wide sm:text-8xl lg:text-[8.5rem]">
            Donde
            <br />
            <span className="text-gradient-fire">Jeank</span>
            <span className="mt-2 block text-3xl text-brand-muted sm:text-4xl lg:text-5xl">Fast Food</span>
          </h1>

          <p className="mt-6 max-w-lg text-lg text-brand-muted sm:text-xl">
            <strong className="font-semibold text-white">{brand.tagline}.</strong> Perros, salchipapas y hamburguesas
            con la receta original y las salsas de la casa que nos hicieron famosos. Ahora en Orlando, FL.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {deliveryPlatforms.map((p) => (
              <ButtonLink key={p.id} href={p.url} external size="lg" variant={p.id === "doordash" ? "primary" : "outline"}>
                Pedir en {p.name}
              </ButtonLink>
            ))}
            <ButtonLink href="#ubicaciones" size="lg" variant="ghost" className="sm:px-3">
              <MapPin className="h-5 w-5 text-brand-orange" aria-hidden="true" /> Ver ubicaciones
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
                <strong className="text-white">{googleReviews.rating}</strong> en Google · {googleReviews.totalReviews}+ reseñas
              </span>
            </div>
          )}
        </div>

        {/* Imagen hero */}
        <div className="relative">
          <div className="absolute -inset-3 rotate-2 rounded-[2rem] bg-fire opacity-80" aria-hidden="true" />
          <ImagePlaceholder
            label="Foto hero · Perro Jeank / Salchipapa"
            alt="Perro caliente colombiano de Donde Jeank"
            className="relative aspect-[4/5] -rotate-1 rounded-[1.75rem] border border-white/10 sm:aspect-square lg:aspect-[4/5]"
            priority
            sizes="(min-width: 1024px) 40vw, 100vw"
            // src="/images/hero.jpg"
          />
          <div className="absolute -bottom-5 -left-3 rotate-[-4deg] rounded-xl bg-white px-4 py-3 text-black shadow-2xl sm:-left-6">
            <p className="font-display text-3xl leading-none">EST. {brand.since}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-brand-red">Original Recipe</p>
          </div>
        </div>
      </div>

      {/* Marquee */}
      <div className="relative border-y border-white/10 bg-brand-orange py-3 text-black">
        <div className="flex w-max animate-marquee whitespace-nowrap" aria-hidden="true">
          {[...marqueeWords, ...marqueeWords, ...marqueeWords, ...marqueeWords].map((w, i) => (
            <span key={i} className="mx-6 flex items-center gap-6 font-display text-2xl uppercase tracking-wider">
              {w} <span className="text-brand-red">✦</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
