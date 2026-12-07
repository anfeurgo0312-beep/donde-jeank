import Image from "next/image";
import { brand } from "@/data/restaurant";
import { cn } from "@/lib/utils";

/**
 * Logo oficial: rostro + wordmark "DONDE JEAN'K FAST FOOD".
 * Versiones recortadas con fondo transparente (de logo1 / logo2) en /images/brand.
 * El rostro "saluda" al pasar el mouse (solo si el usuario no pidió reducir movimiento).
 */
export default function Logo({
  className,
  compact = false,
  size = "md",
}: {
  className?: string;
  /** Solo el rostro */
  compact?: boolean;
  size?: "md" | "lg";
}) {
  const h = size === "lg" ? "h-14" : "h-10 lg:h-11";

  return (
    <span className={cn("group/logo flex items-center gap-2", className)}>
      <Image
        src={brand.logos.face}
        alt=""
        width={295}
        height={449}
        priority
        className={cn(
          "w-auto shrink-0 origin-bottom drop-shadow-[0_2px_8px_rgba(255,140,26,0.35)] motion-safe:group-hover/logo:animate-wiggle",
          h,
        )}
      />
      {!compact && (
        <Image
          src={brand.logos.wordmark}
          alt={brand.fullName}
          width={860}
          height={423}
          priority
          className={cn("w-auto shrink-0", h)}
        />
      )}
    </span>
  );
}

/** Rostro pequeño para acentos (encabezados, separadores) */
export function FaceMark({ className, animate = "none" }: { className?: string; animate?: "none" | "peek" | "wiggle-hover" }) {
  return (
    <Image
      src={brand.logos.face}
      alt=""
      aria-hidden="true"
      width={295}
      height={449}
      className={cn(
        "inline-block w-auto shrink-0",
        animate === "peek" && "motion-safe:animate-peek",
        animate === "wiggle-hover" && "motion-safe:group-hover:animate-wiggle",
        className,
      )}
    />
  );
}

/** Sello circular (logo3 / logo4) */
export function SealMark({ className, animate = "none", sizes = "160px" }: { className?: string; animate?: "none" | "sway" | "spin"; sizes?: string }) {
  return (
    <Image
      src={brand.logos.seal}
      alt=""
      aria-hidden="true"
      width={640}
      height={626}
      sizes={sizes}
      className={cn(
        "h-auto shrink-0",
        animate === "sway" && "motion-safe:animate-sway",
        animate === "spin" && "motion-safe:animate-spin-slow",
        className,
      )}
    />
  );
}
