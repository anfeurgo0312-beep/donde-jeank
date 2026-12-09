"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

type Props = {
  /** Rutas en orden de preferencia: si una no existe, se usa la siguiente */
  sources: string[];
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
};

/**
 * Imagen con respaldo automático (ej. /images/hero.jpg → /images/salchipapa-barrio.jpg).
 * Si ninguna ruta carga, no muestra un ícono roto: queda el fondo del contenedor.
 * El contenedor padre define el tamaño (position relative + aspect-ratio).
 */
export default function FallbackImage({ sources, alt, className, priority, sizes = "100vw" }: Props) {
  const [index, setIndex] = useState(0);
  const imgRef = useRef<HTMLImageElement>(null);
  const src = sources[index];
  // Avanza solo desde la ruta que falló (evita saltarse una si el error llega dos veces)
  const fail = (failed: number) => setIndex((cur) => (cur === failed ? failed + 1 : cur));

  // La imagen puede fallar antes de que React "despierte" la página (onError no alcanza a correr):
  // al montar, si ya terminó de cargar sin contenido, pasamos a la siguiente ruta.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setIndex((cur) => (cur === index ? index + 1 : cur));
  }, [index]);

  if (!src) return null;

  return (
    <Image
      key={src}
      ref={imgRef}
      src={src}
      alt={alt}
      fill
      priority={priority && index === 0}
      sizes={sizes}
      onError={() => fail(index)}
      className={cn("object-cover", className)}
    />
  );
}
