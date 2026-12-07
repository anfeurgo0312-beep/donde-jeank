"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, Quote, Star } from "lucide-react";
import type { Review } from "@/types";
import { googleReviews, reviews } from "@/data/restaurant";
import SectionHeading from "@/components/ui/SectionHeading";
import ButtonLink from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/i18n/LanguageContext";

/* ------------------------------------------------------------
 * Estrellas (rating de 0 a 5, admite decimales para el promedio)
 * ---------------------------------------------------------- */
function Stars({ rating, size = "h-4 w-4" }: { rating: number; size?: string }) {
  const { t } = useLanguage();
  return (
    <div className="flex gap-0.5" role="img" aria-label={t.reviews.starsLabel(rating)}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn(size, i < Math.round(rating) ? "fill-brand-orange text-brand-orange" : "text-white/20")}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------
 * Tarjeta de reseña (mismo estilo que antes)
 * ---------------------------------------------------------- */
/** Reseñas más largas que esto se recortan a 6 líneas con "Leer más" */
const LONG_REVIEW = 260;

function ReviewCard({ review }: { review: Review }) {
  const { t, tr } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const isLong = review.text.length > LONG_REVIEW;
  const initial = review.author.trim().charAt(0).toUpperCase();

  return (
    <figure className="relative flex h-full flex-col rounded-3xl border border-white/10 bg-brand-surface p-7">
      <Quote className="absolute right-6 top-6 h-10 w-10 text-brand-orange/20" aria-hidden="true" />
      <Stars rating={review.rating} />

      {/* Texto original del cliente, en su idioma (lang ayuda a los lectores de pantalla) */}
      <blockquote lang={review.lang} className="mt-4 flex-1 text-brand-muted">
        <p className={cn("whitespace-pre-line", isLong && !expanded && "line-clamp-6")}>“{review.text}”</p>
        {isLong && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="mt-2 text-sm font-bold text-brand-orange hover:underline"
          >
            {expanded ? t.reviews.readLess : t.reviews.readMore}
          </button>
        )}
      </blockquote>

      <figcaption className="mt-6 flex items-center justify-between gap-3 text-sm">
        <span className="flex min-w-0 items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-orange/15 font-display text-xl text-brand-orange" aria-hidden="true">
            {initial}
          </span>
          <span className="min-w-0">
            <span className="block truncate font-bold text-white">{review.author}</span>
            {review.timeAgo && <span className="block text-xs text-white/40">{tr(review.timeAgo)}</span>}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2 text-xs text-white/40" title={t.reviews.verified}>
          {review.isPlaceholder && (
            <span className="rounded bg-white/10 px-1.5 py-0.5 font-bold uppercase tracking-wider text-white/60">{t.common.example}</span>
          )}
          {review.source}
        </span>
      </figcaption>
    </figure>
  );
}

/* ------------------------------------------------------------
 * Sección con carrusel
 * - Móvil: deslizar con el dedo (scroll-snap nativo) + botones
 * - Escritorio: botones, puntos y flechas del teclado
 * - Muestra 1 tarjeta en móvil, 2 en tablet y 3 en escritorio
 * ---------------------------------------------------------- */
export default function Reviews() {
  const { t } = useLanguage();
  const R = t.reviews;
  const trackRef = useRef<HTMLUListElement>(null);
  const [first, setFirst] = useState(0); // primera tarjeta visible
  const [visible, setVisible] = useState(1); // cuántas caben a la vez
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [scrollable, setScrollable] = useState(false);
  const total = reviews.length;

  /** Lee la posición del carrusel y actualiza indicador y botones */
  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const slides = Array.from(track.children) as HTMLElement[];
    if (slides.length === 0) return;

    const left = track.scrollLeft;
    const maxLeft = track.scrollWidth - track.clientWidth;
    const slideW = slides[0].offsetWidth;
    const gap = slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft - slideW : 0;

    // Tarjeta más cercana al borde izquierdo
    let idx = 0;
    let best = Infinity;
    slides.forEach((s, i) => {
      const d = Math.abs(s.offsetLeft - slides[0].offsetLeft - left);
      if (d < best) {
        best = d;
        idx = i;
      }
    });

    const perView = Math.max(1, Math.floor((track.clientWidth + gap + 2) / (slideW + gap)));
    // Al final del carrusel, la "primera visible" es la que deja ver la última
    if (left >= maxLeft - 4) idx = Math.max(0, slides.length - perView);

    setFirst(idx);
    setVisible(perView);
    setAtStart(left <= 4);
    setAtEnd(left >= maxLeft - 4);
    setScrollable(maxLeft > 4);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    track.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(onScroll);
    ro.observe(track);
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("scroll", onScroll);
      ro.disconnect();
    };
  }, [update]);

  const goTo = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const slides = Array.from(track.children) as HTMLElement[];
    const target = slides[Math.max(0, Math.min(index, slides.length - 1))];
    if (!target) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left: target.offsetLeft - slides[0].offsetLeft, behavior: reduceMotion ? "auto" : "smooth" });
  }, []);

  const prev = () => goTo(first - 1);
  const next = () => goTo(first + 1);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    }
  };

  const last = Math.min(total, first + visible);
  const positionLabel = visible > 1 && last > first + 1 ? `${first + 1}–${last} / ${total}` : `${first + 1} / ${total}`;

  const arrowCls =
    "grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/15 text-white transition-colors hover:border-brand-orange hover:text-brand-orange disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-white/15 disabled:hover:text-white";

  return (
    <section id="resenas" className="section">
      <div className="container">
        <SectionHeading
          eyebrow={R.eyebrow}
          title={<>{R.title} <span className="text-gradient-fire">{R.titleHighlight}</span></>}
          description={R.description}
        />

        {/* Resumen de Google (solo con datos reales: totalReviews > 0) */}
        {googleReviews.totalReviews > 0 && (
          <div className="-mt-4 mb-10 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-brand-muted">
            <span className="font-display text-4xl leading-none text-white">{googleReviews.rating.toFixed(1)}</span>
            <Stars rating={googleReviews.rating} size="h-5 w-5" />
            <span>
              {R.onGoogle(googleReviews.totalReviews)} <strong className="text-white">Google</strong>
            </span>
          </div>
        )}

        {total > 0 && (
          <div
            role="region"
            aria-roledescription={R.carousel}
            aria-label={R.region}
            onKeyDown={onKeyDown}
          >
            {/* Pista deslizable */}
            <ul
              ref={trackRef}
              tabIndex={0}
              aria-label={R.track}
              className="relative -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pb-2 outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-brand-orange/60 sm:mx-0 sm:scroll-px-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
            >
              {reviews.map((r, i) => (
                <li
                  key={r.id}
                  role="group"
                  aria-roledescription={R.slide}
                  aria-label={R.of(i + 1, total)}
                  className="w-[85%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)]"
                >
                  <ReviewCard review={r} />
                </li>
              ))}
            </ul>

            {/* Controles */}
            <div className="mt-6 flex items-center justify-center gap-4">
              {scrollable && (
                <button type="button" onClick={prev} disabled={atStart} aria-label={R.prev} className={arrowCls}>
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
              )}

              <div className="flex flex-col items-center gap-2">
                <span className="text-sm font-bold tabular-nums tracking-wider text-white" aria-live="polite">
                  {positionLabel}
                </span>
                {scrollable && (
                  <div className="flex items-center gap-1.5">
                    {reviews.map((r, i) => {
                      const on = i >= first && i < last;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => goTo(i)}
                          aria-label={R.goTo(i + 1)}
                          aria-current={on ? "true" : undefined}
                          className="group grid h-6 place-items-center px-0.5"
                        >
                          <span
                            className={cn(
                              "block h-2 rounded-full transition-all duration-300",
                              on ? "w-6 bg-brand-orange" : "w-2 bg-white/20 group-hover:bg-white/40",
                            )}
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {scrollable && (
                <button type="button" onClick={next} disabled={atEnd} aria-label={R.next} className={arrowCls}>
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}

        <div className="mt-10 flex justify-center">
          <ButtonLink href={googleReviews.writeReviewUrl} external size="lg">
            <Star className="h-5 w-5" aria-hidden="true" /> {R.write}
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

