import { ArrowUpRight, BellRing, Cake, ShieldCheck, Stamp } from "lucide-react";
import { brand, loyaltyProgram } from "@/data/restaurant";

const perkIcons = { stamp: Stamp, cake: Cake, bell: BellRing } as const;

/**
 * Club Jeank — plan de fidelización.
 * La inscripción y el acceso se hacen en Clubify (enlace en `loyaltyProgram.url`).
 * Nota: el formulario anterior (LoyaltyForm + /api/loyalty) ya no se muestra
 * para no tener dos registros distintos.
 */
export default function LoyaltyClub() {
  return (
    <section id="club" className="section relative">
      <div className="container">
        <div className="relative overflow-hidden rounded-[2rem] bg-fire p-1">
          <div className="grid items-center gap-10 rounded-[1.8rem] bg-brand-black p-7 sm:p-10 lg:grid-cols-2 lg:gap-14 lg:p-14">
            {/* Texto + beneficios */}
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-brand-orange">Plan de fidelización</p>
              <h2 className="font-display text-5xl uppercase leading-[0.95] tracking-wide sm:text-6xl">
                Únete al <span className="text-gradient-fire">{loyaltyProgram.name}</span>
              </h2>
              <p className="mt-4 text-lg text-brand-muted">
                Ser del barrio tiene sus ventajas. Inscríbete gratis con tu nombre y tu WhatsApp y empieza a sumar sellos.
              </p>
              <ul className="mt-8 space-y-5">
                {loyaltyProgram.perks.map((perk) => {
                  const Icon = perkIcons[perk.icon];
                  return (
                    <li key={perk.title} className="flex gap-4">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-orange/15 text-brand-orange">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="font-bold text-white">{perk.title}</p>
                        <p className="text-sm text-brand-muted">{perk.text}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Tarjeta de sellos + acceso */}
            <div className="flex flex-col items-center rounded-3xl border border-white/10 bg-brand-surface p-6 text-center sm:p-8">
              <div className="w-full max-w-sm rotate-[-2deg] rounded-2xl bg-fire p-5 text-left text-black shadow-2xl shadow-brand-orange/20" aria-hidden="true">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-display text-3xl leading-none">CLUB JEANK</p>
                    <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-black/70">Tarjeta de sellos · Since {brand.since}</p>
                  </div>
                  <Stamp className="h-7 w-7" />
                </div>
                <div className="mt-5 grid grid-cols-5 gap-2">
                  {Array.from({ length: loyaltyProgram.stamps }).map((_, i) => (
                    <span
                      key={i}
                      className={
                        i < 3
                          ? "grid aspect-square place-items-center rounded-full bg-black font-display text-lg text-brand-orange"
                          : "aspect-square rounded-full border-2 border-dashed border-black/40"
                      }
                    >
                      {i < 3 ? "DJ" : ""}
                    </span>
                  ))}
                </div>
              </div>

              <a
                href={loyaltyProgram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-brand-orange px-6 font-bold uppercase tracking-wide text-black shadow-[0_8px_30px_-8px_rgba(249,115,22,0.6)] transition-all hover:bg-brand-orange-dark active:scale-[0.98]"
              >
                {loyaltyProgram.cta}
                <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                <span className="sr-only">(se abre en una pestaña nueva)</span>
              </a>
              <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-white/40">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                Se abre la página oficial del club en {loyaltyProgram.provider}. Es gratis.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

