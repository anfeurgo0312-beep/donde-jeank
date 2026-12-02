import { story } from "@/data/restaurant";
import SectionHeading from "@/components/ui/SectionHeading";
import ImagePlaceholder from "@/components/ui/ImagePlaceholder";

export default function Story() {
  return (
    <section id="historia" className="section relative overflow-hidden border-y border-white/5 bg-brand-surface/40">
      <div className="pointer-events-none absolute -left-20 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-brand-orange/10 blur-[120px]" aria-hidden="true" />

      <div className="container relative grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Collage de fotos */}
        <div className="relative order-2 lg:order-1">
          <ImagePlaceholder
            src={story.images.main}
            label="Foto del equipo / local"
            alt="Equipo de Donde Jeank Fast Food"
            className="aspect-[4/5] w-[85%] border border-white/10"
            sizes="(min-width: 1024px) 40vw, 85vw"
          />
          <ImagePlaceholder
            src={story.images.secondary}
            label="Foto del food truck"
            alt="Food truck de Donde Jeank en Goldenrod"
            className="absolute -bottom-8 right-0 aspect-square w-[50%] border-4 border-brand-black shadow-2xl"
            sizes="(min-width: 1024px) 20vw, 50vw"
          />
          <div className="absolute -top-4 right-4 rotate-6 rounded-full bg-brand-red px-5 py-5 text-center font-display leading-none text-white shadow-xl sm:right-10">
            <span className="block text-xs tracking-widest">SINCE</span>
            <span className="block text-3xl">1994</span>
          </div>
        </div>

        {/* Texto */}
        <div className="order-1 lg:order-2">
          <SectionHeading
            align="left"
            eyebrow="Nuestra historia"
            title={<>{story.title.split(" ").slice(0, -1).join(" ")} <span className="text-gradient-fire">{story.title.split(" ").slice(-1)}</span></>}
            className="mb-8"
          />
          <div className="space-y-5 text-lg leading-relaxed text-brand-muted">
            {story.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-8">
            {story.stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display text-4xl text-brand-orange sm:text-5xl">{s.value}</dd>
                <dd className="mt-1 text-xs font-semibold uppercase tracking-wider text-brand-muted">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
