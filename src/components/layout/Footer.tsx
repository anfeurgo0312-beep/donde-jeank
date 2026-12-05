import { MapPin, Phone } from "lucide-react";
import { brand, contact, locations, loyaltyProgram, navLinks, socials } from "@/data/restaurant";
import { summarizeHours } from "@/lib/hours";
import { fullAddress, mapsDirectionsUrl } from "@/lib/utils";
import { InstagramIcon, TikTokIcon, WhatsAppIcon, YouTubeIcon } from "@/components/icons/SocialIcons";
import Logo from "@/components/ui/Logo";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-white/10 bg-brand-surface">
      <div className="flag-stripe h-1 w-full opacity-80" aria-hidden="true" />

      <div className="container grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_0.8fr]">
        {/* Marca */}
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-sm text-brand-muted">{brand.tagline}. {brand.badge}.</p>
          <a href={contact.phoneHref} className="mt-6 flex items-center gap-2 font-display text-3xl tracking-wide hover:text-brand-orange">
            <Phone className="h-5 w-5 text-brand-orange" aria-hidden="true" />
            {contact.phoneDisplay}
          </a>
          <div className="mt-6 flex gap-3">
            {[
              { href: socials.instagram.url, label: `Instagram ${socials.instagram.handle}`, Icon: InstagramIcon },
              { href: socials.tiktok.url, label: `TikTok ${socials.tiktok.handle}`, Icon: TikTokIcon },
              { href: socials.youtube.url, label: `YouTube ${socials.youtube.handle}`, Icon: YouTubeIcon },
              { href: contact.whatsappUrl(), label: "WhatsApp", Icon: WhatsAppIcon },
            ].map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="grid h-11 w-11 place-items-center rounded-full border border-white/10 text-white transition-colors hover:border-brand-orange hover:bg-brand-orange hover:text-black"
              >
                <Icon className="h-5 w-5" />
              </a>
            ))}
          </div>
          <div className="mt-4 space-y-1 text-sm text-brand-muted">
            <p>IG: {socials.instagram.handle}</p>
            <p>TikTok: {socials.tiktok.handle}</p>
            <p>
              YouTube:{" "}
              <a href={socials.youtube.url} target="_blank" rel="noopener noreferrer" className="hover:text-brand-orange">
                {socials.youtube.handle}
              </a>
            </p>
          </div>
        </div>

        {/* Sedes */}
        {locations.map((l) => (
          <div key={l.id}>
            <h3 className="font-display text-2xl uppercase tracking-wide text-white">{l.name}</h3>
            <a
              href={mapsDirectionsUrl(l)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex gap-2 text-sm text-brand-muted hover:text-white"
            >
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
              {fullAddress(l)}
            </a>
            <dl className="mt-4 space-y-1.5 text-sm">
              {summarizeHours(l.hours).map((g) => (
                <div key={g.days} className="flex justify-between gap-3">
                  <dt className="font-semibold text-white">{g.days}</dt>
                  <dd className={g.range === "Cerrado" ? "text-red-400" : "text-brand-muted"}>{g.range}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}

        {/* Accesos rápidos */}
        <nav aria-label="Accesos rápidos">
          <h3 className="font-display text-2xl uppercase tracking-wide text-white">Explora</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {[...navLinks, { label: "Reseñas", href: "#resenas" }].map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-brand-muted transition-colors hover:text-brand-orange">
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href={loyaltyProgram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-brand-orange transition-colors hover:text-white"
              >
                Inscríbete al {loyaltyProgram.name} ↗
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/5">
        <div className="container flex flex-col items-center justify-between gap-2 py-6 text-xs text-white/40 sm:flex-row">
          <p>© {year} {brand.fullName}. Todos los derechos reservados.</p>
          <p>Hecho con sabor de barrio en Orlando, FL 🇨🇴🇺🇸</p>
        </div>
      </div>
    </footer>
  );
}

