import { ArrowUpRight, Bike, MessageCircle } from "lucide-react";
import { contact, deliveryPlatforms } from "@/data/restaurant";
import SectionHeading from "@/components/ui/SectionHeading";

export default function DeliveryLinks() {
  return (
    <section id="delivery" className="section relative">
      <div className="container">
        <SectionHeading
          eyebrow="Delivery"
          title={<>El barrio <span className="text-gradient-fire">a tu puerta</span></>}
          description="Elige tu app favorita y pide en segundos. También puedes escribirnos directo por WhatsApp."
        />

        <div className="mx-auto grid max-w-5xl gap-5 md:grid-cols-3">
          {deliveryPlatforms.map((p) => (
            <a
              key={p.id}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-brand-surface p-7 transition-all duration-300 hover:-translate-y-1 hover:border-white/25"
              style={{ ["--accent" as string]: p.accent }}
            >
              <span
                className="absolute inset-x-0 top-0 h-1.5 bg-[var(--accent)]"
                aria-hidden="true"
              />
              <span
                className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[var(--accent)] opacity-10 blur-2xl transition-opacity group-hover:opacity-30"
                aria-hidden="true"
              />
              <div>
                <div className="mb-6 grid h-12 w-12 place-items-center rounded-2xl bg-[var(--accent)] text-white">
                  {/* TODO: reemplazar por logo oficial en /public/images/doordash.svg, ubereats.svg */}
                  <Bike className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="font-display text-4xl uppercase tracking-wide">{p.name}</h3>
                <p className="mt-2 text-brand-muted">{p.tagline}</p>
              </div>
              <span className="mt-8 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white">
                Pedir ahora
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </a>
          ))}

          {/* WhatsApp directo */}
          <a
            href={contact.whatsappUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex flex-col justify-between overflow-hidden rounded-3xl bg-fire p-7 text-black transition-all duration-300 hover:-translate-y-1"
          >
            <div>
              <div className="mb-6 grid h-12 w-12 place-items-center rounded-2xl bg-black text-brand-orange">
                <MessageCircle className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="font-display text-4xl uppercase tracking-wide">WhatsApp</h3>
              <p className="mt-2 font-medium text-black/75">Pide directo o pregunta por pedidos grandes y eventos.</p>
            </div>
            <span className="mt-8 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider">
              {contact.phoneDisplay}
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
