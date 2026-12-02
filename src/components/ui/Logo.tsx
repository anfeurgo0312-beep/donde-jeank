import Image from "next/image";
import { brand } from "@/data/restaurant";
import { cn } from "@/lib/utils";

/** Logo: usa la imagen de `brand.logo` si existe; si no, un wordmark tipográfico. */
export default function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  if (brand.logo) {
    return (
      <Image src={brand.logo} alt={brand.fullName} width={160} height={56} className={cn("h-10 w-auto", className)} priority />
    );
  }

  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-fire font-display text-2xl leading-none text-black shadow-lg shadow-brand-orange/30">
        DJ
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-2xl tracking-wide">
            DONDE <span className="text-brand-orange">JEANK</span>
          </span>
          <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-brand-muted">Fast Food · Since {brand.since}</span>
        </span>
      )}
    </span>
  );
}
