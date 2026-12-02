import { Gift, Percent, Sparkles } from "lucide-react";
import LoyaltyForm from "./LoyaltyForm";

const perks = [
  { icon: Gift, title: "Regalo de bienvenida", text: "Una salsa de la casa gratis en tu próxima visita." }, // TODO: confirmar beneficio real
  { icon: Percent, title: "Promos exclusivas", text: "Descuentos y combos solo para miembros, por WhatsApp o email." },
  { icon: Sparkles, title: "Primero en la tienda", text: "Acceso anticipado a nuestras salsas en frasco." },
];

export default function LoyaltyClub() {
  return (
    <section id="club" className="section relative">
      <div className="container">
        <div className="relative overflow-hidden rounded-[2rem] bg-fire p-1">
          <div className="grid gap-10 rounded-[1.8rem] bg-brand-black p-7 sm:p-10 lg:grid-cols-2 lg:gap-14 lg:p-14">
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-brand-orange">Club de fidelización</p>
              <h2 className="font-display text-5xl uppercase leading-[0.95] tracking-wide sm:text-6xl">
                Únete al <span className="text-gradient-fire">Club Jeank</span>
              </h2>
              <p className="mt-4 text-lg text-brand-muted">
                Ser del barrio tiene sus ventajas. Regístrate gratis y recibe beneficios cada vez que nos visitas.
              </p>
              <ul className="mt-8 space-y-5">
                {perks.map(({ icon: Icon, title, text }) => (
                  <li key={title} className="flex gap-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-orange/15 text-brand-orange">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-bold text-white">{title}</p>
                      <p className="text-sm text-brand-muted">{text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <LoyaltyForm />
          </div>
        </div>
      </div>
    </section>
  );
}
