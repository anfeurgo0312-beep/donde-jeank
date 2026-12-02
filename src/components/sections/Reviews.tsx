import { ExternalLink, Quote, Star } from "lucide-react";
import { googleReviews, reviews } from "@/data/restaurant";
import SectionHeading from "@/components/ui/SectionHeading";
import ButtonLink from "@/components/ui/Button";

export default function Reviews() {
  return (
    <section id="resenas" className="section">
      <div className="container">
        <SectionHeading
          eyebrow="Reseñas"
          title={<>Lo que dice <span className="text-gradient-fire">el barrio</span></>}
          description="Tu opinión nos ayuda a crecer. Si te gustó, cuéntaselo a Google."
        />

        <div className="grid gap-5 md:grid-cols-3">
          {reviews.map((r) => (
            <figure key={r.id} className="relative flex flex-col rounded-3xl border border-white/10 bg-brand-surface p-7">
              <Quote className="absolute right-6 top-6 h-10 w-10 text-brand-orange/20" aria-hidden="true" />
              <div className="flex gap-0.5" aria-label={`${r.rating} de 5 estrellas`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={i < r.rating ? "h-4 w-4 fill-brand-orange text-brand-orange" : "h-4 w-4 text-white/20"}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-brand-muted">“{r.text}”</blockquote>
              <figcaption className="mt-6 flex items-center justify-between text-sm">
                <span className="font-bold text-white">{r.author}</span>
                <span className="flex items-center gap-2 text-xs text-white/40">
                  {r.isPlaceholder && (
                    <span className="rounded bg-white/10 px-1.5 py-0.5 font-bold uppercase tracking-wider text-white/60">Ejemplo</span>
                  )}
                  {r.source}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <ButtonLink href={googleReviews.writeReviewUrl} external size="lg">
            <Star className="h-5 w-5" aria-hidden="true" /> Déjanos tu reseña en Google
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
