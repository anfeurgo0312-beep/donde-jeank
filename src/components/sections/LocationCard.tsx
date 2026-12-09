"use client";

import { useState } from "react";
import { Camera, Map as MapIcon, MapPin, Navigation, Phone, Store, Truck } from "lucide-react";
import type { Location } from "@/types";
import { phoneForLocation } from "@/data/phones";
import { focusClass, locationPhotos } from "@/data/images";
import ImagePlaceholder from "@/components/ui/ImagePlaceholder";
import { cn } from "@/lib/utils";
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
  // Fotos de la sede (src/data/images.ts → locationPhotos); sin fotos se muestra solo el mapa
  const photos = locationPhotos[location.id] ?? (location.image ? [{ src: location.image }] : []);
  const [view, setView] = useState<"photos" | "map">(photos.length ? "photos" : "map");
  const [active, setActive] = useState(0);
  const photo = photos[active];

  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-brand-surface">
      {/* Fotos de la sede / mapa embebido */}
      <div className="relative aspect-[16/10] w-full bg-brand-elevated">
        {view === "photos" && photo ? (
          <>
            <ImagePlaceholder
              key={photo.src}
              src={photo.src}
              alt={photo.alt ? tr(photo.alt) : name}
              label={name}
              className={cn("h-full w-full rounded-none", focusClass[photo.focus ?? "center"])}
              sizes="(min-width: 1024px) 45vw, 100vw"
            />
            {photos.length > 1 && (
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-brand-black/70 px-2.5 py-2 backdrop-blur">
                {photos.map((p, i) => (
                  <button
                    key={p.src}
                    type="button"
                    onClick={() => setActive(i)}
                    aria-label={t.locations.viewPhoto(i + 1, photos.length)}
                    aria-current={i === active}
                    className={cn("h-2.5 rounded-full transition-all", i === active ? "w-6 bg-brand-orange" : "w-2.5 bg-white/50 hover:bg-white")}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <iframe
            title={t.locations.map(name)}
            src={mapsEmbedUrl(location)}
            className="absolute inset-0 h-full w-full grayscale-[60%] invert-[90%] hue-rotate-180 contrast-[0.9]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        )}
        {photos.length > 0 && (
          <div className="absolute right-3 top-3 flex rounded-full bg-brand-black/85 p-1 text-xs font-bold uppercase tracking-wider backdrop-blur">
            {([
              { id: "photos", label: t.locations.photos, Icon: Camera },
              { id: "map", label: t.locations.mapTab, Icon: MapIcon },
            ] as const).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                aria-pressed={view === id}
                className={cn("flex items-center gap-1 rounded-full px-3 py-1.5 transition-colors", view === id ? "bg-brand-orange text-black" : "text-white/80 hover:text-white")}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" /> {label}
              </button>
            ))}
          </div>
        )}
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
