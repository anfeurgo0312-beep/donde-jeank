"use client";

import { story } from "@/data/restaurant";
import SectionHeading from "@/components/ui/SectionHeading";
import ImagePlaceholder from "@/components/ui/ImagePlaceholder";
import { SealMark } from "@/components/ui/Logo";
import { useLanguage } from "@/i18n/LanguageContext";
import { focusClass, sectionPhotos } from "@/data/images";
import { cn } from "@/lib/utils";

export default function Story() {
  const { t, tr } = useLanguage();
  return (
    <section id="historia" className="section relative overflow-hidden border-y border-white/5 bg-brand-surface/40">
      <div className="pointer-events-none absolute -left-20 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-brand-orange/10 blur-[120px]" aria-hidden="true" />

      <div className="container relative grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Collage de fotos */}
        <div className="relative order-2 lg:order-1">
          <ImagePlaceholder
            src={sectionPhotos.storyMain?.src ?? story.images.main}
            label={t.story.photoTeam}
            alt={sectionPhotos.storyMain?.alt ? tr(sectionPhotos.storyMain.alt) : t.story.photoTeamAlt}
            className={cn("aspect-[4/5] w-[85%] border border-white/10", focusClass[sectionPhotos.storyMain?.focus ?? "center"])}
            sizes="(min-width: 1024px) 40vw, 85vw"
          />
          {/* Foto secundaria superpuesta (el contenedor absoluto evita choque con el "relative" interno) */}
          <div className="absolute -bottom-8 right-0 aspect-square w-[50%]">
            <ImagePlaceholder
              src={sectionPhotos.storySecondary?.src ?? story.images.secondary}
              label={t.story.photoTruck}
              alt={sectionPhotos.storySecondary?.alt ? tr(sectionPhotos.storySecondary.alt) : t.story.photoTruckAlt}
              className={cn("h-full w-full border-4 border-brand-black shadow-2xl", focusClass[sectionPhotos.storySecondary?.focus ?? "center"])}
              sizes="(min-width: 1024px) 20vw, 50vw"
            />
          </div>
          {/* Sello oficial: entra "estampado" y se balancea suave */}
          <div className="absolute -top-8 right-0 w-32 rounded-full bg-brand-black/90 p-1.5 shadow-2xl ring-2 ring-brand-orange/70 motion-safe:animate-stamp-in sm:right-6 sm:w-40">
            <SealMark animate="sway" className="w-full" sizes="160px" />
          </div>
        </div>

        {/* Texto */}
        <div className="order-1 lg:order-2">
          <SectionHeading
            align="left"
            eyebrow={t.story.eyebrow}
            title={<>{tr(story.title)} <span className="text-gradient-fire">{tr(story.titleHighlight)}</span></>}
            className="mb-8"
          />
          <div className="space-y-5 text-lg leading-relaxed text-brand-muted">
            {story.paragraphs.map((p, i) => (
              <p key={i}>{tr(p)}</p>
            ))}
          </div>

          <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-8">
            {story.stats.map((s) => (
              <div key={s.value}>
                <dt className="sr-only">{tr(s.label)}</dt>
                <dd className="font-display text-4xl text-brand-orange sm:text-5xl">{s.value}</dd>
                <dd className="mt-1 text-xs font-semibold uppercase tracking-wider text-brand-muted">{tr(s.label)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
