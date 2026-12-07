"use client";

import { locations } from "@/data/restaurant";
import SectionHeading from "@/components/ui/SectionHeading";
import LocationCard from "./LocationCard";
import { useLanguage } from "@/i18n/LanguageContext";

export default function Locations() {
  const { t } = useLanguage();
  return (
    <section id="ubicaciones" className="section">
      <div className="container">
        <SectionHeading
          eyebrow={t.locations.eyebrow}
          title={<>{t.locations.title} <span className="text-gradient-fire">{t.locations.titleHighlight}</span></>}
          description={t.locations.description}
        />
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          {locations.map((l) => (
            <LocationCard key={l.id} location={l} />
          ))}
        </div>
      </div>
    </section>
  );
}
