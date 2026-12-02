import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  src?: string;
  alt: string;
  /** Texto que indica qué foto va aquí */
  label: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
};

/**
 * Muestra la imagen real si `src` existe; si no, un placeholder con estilo de marca
 * que indica qué foto reemplazar. El contenedor padre define el tamaño (aspect-ratio).
 */
export default function ImagePlaceholder({ src, alt, label, className, priority, sizes = "100vw" }: Props) {
  return (
    <div className={cn("relative overflow-hidden rounded-2xl bg-brand-surface", className)}>
      {src ? (
        <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className="object-cover" />
      ) : (
        <div className="grain absolute inset-0 flex flex-col items-center justify-center gap-3 border border-dashed border-white/15 bg-grain p-6 text-center">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-orange/10 via-transparent to-brand-red/10" />
          <ImageIcon className="relative h-8 w-8 text-brand-orange/70" aria-hidden="true" />
          <span className="relative text-xs font-semibold uppercase tracking-widest text-white/50">{label}</span>
        </div>
      )}
    </div>
  );
}
