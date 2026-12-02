import { locations } from "@/data/restaurant";
import SectionHeading from "@/components/ui/SectionHeading";
import LocationCard from "./LocationCard";

export default function Locations() {
  return (
    <section id="ubicaciones" className="section">
      <div className="container">
        <SectionHeading
          eyebrow="Ubicaciones · Orlando, FL"
          title={<>Ven y <span className="text-gradient-fire">pruébalo</span></>}
          description="Un local y un food truck. Horarios en hora de Orlando (ET); el estado se actualiza en tiempo real."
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
