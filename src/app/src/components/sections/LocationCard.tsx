"use client";

import { MapPin, Navigation, Phone, Store, Truck } from "lucide-react";
import type { Location } from "@/types";
import { phoneForLocation } from "@/data/phones";
import { fullAddress, mapsDirectionsUrl, mapsEmbedUrl } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import ButtonLink from "@/components/ui/Button";
import OpenStatusBadge from "./OpenStatusBadge";
import HoursTable from "./HoursTable";
import { useLanguage } from "@/i18n/LanguageContext";

export default function LocationCard({ location }: { location: Location }) {
  const { t, tr } = useLanguage();
  const name = tr(location.name);
  const TypeIcon = location.type === "food-truck" ? Truck : Store;
  // Teléfono propio de cada sede (src/data/phones.ts)
  const phone = phoneForLocation(location.id, location.phone);

  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-brand-surface">
      {/* Mapa embebido */}
      <div className="relative aspect-[16/10] w-full bg-brand-elevated">
        <iframe
          title={t.locations.map(name)}
          src={mapsEmbedUrl(location)}
          className="absolute inset-0 h-full w-full grayscale-[60%] invert-[90%] hue-rotate-180 contrast-[0.9]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-brand-black/90 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-brand-orange backdrop-blur">
          <TypeIcon className="h-3.5 w-3.5" aria-hidden="true" />
          {tr(location.badge)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <OpenStatusBadge hours={location.hours} />

        <h3 className="mt-4 font-display text-4xl uppercase tracking-wide">{name}</h3>

        <ul className="mt-4 space-y-2 text-brand-muted">
          <li className="flex gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange" aria-hidden="true" />
            <address className="not-italic">{fullAddress(location)}</address>
          </li>
          <li className="flex gap-3">
            <Phone className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange" aria-hidden="true" />
            <a href={phone.href} className="hover:text-white">
              {phone.display}
            </a>
          </li>
        </ul>

        <div className="mt-6 rounded-2xl border border-white/5 bg-brand-black/60 p-2">
          <HoursTable hours={location.hours} />
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <ButtonLink
            href={`https://wa.me/${location.whatsapp}?text=${encodeURIComponent(t.locations.whatsappMsg(name))}`}
            external
            variant="whatsapp"
          >
            <WhatsAppIcon className="h-4 w-4" /> WhatsApp
          </ButtonLink>
          <ButtonLink href={mapsDirectionsUrl(location)} external variant="outline">
            <Navigation className="h-4 w-4" aria-hidden="true" /> {t.locations.directions}
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}
