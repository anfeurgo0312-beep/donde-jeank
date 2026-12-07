/* Banderas en SVG (los emojis de bandera no se ven en Windows).
 * Se dibujan para llenar un círculo: usar dentro de un contenedor redondo con overflow-hidden. */

type FlagProps = { className?: string };

/** Colombia: amarillo (mitad superior), azul y rojo */
export function FlagCO({ className }: FlagProps) {
  return (
    <svg viewBox="0 0 36 36" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <rect width="36" height="18" fill="#FCD116" />
      <rect y="18" width="36" height="9" fill="#003893" />
      <rect y="27" width="36" height="9" fill="#CE1126" />
    </svg>
  );
}

/** Estados Unidos: 13 franjas y cantón azul con estrellas simplificadas */
export function FlagUS({ className }: FlagProps) {
  const stripeH = 36 / 13;
  return (
    <svg viewBox="0 0 36 36" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <rect width="36" height="36" fill="#FFFFFF" />
      {Array.from({ length: 7 }).map((_, i) => (
        <rect key={i} y={i * 2 * stripeH} width="36" height={stripeH} fill="#B22234" />
      ))}
      <rect width="17" height={stripeH * 7} fill="#3C3B6E" />
      {[3, 7.5, 12, 16.5].map((y, r) =>
        [3, 7, 11, 15].slice(0, r % 2 ? 3 : 4).map((x) => (
          <circle key={`${x}-${y}`} cx={r % 2 ? x + 2 : x} cy={y} r="1" fill="#FFFFFF" />
        )),
      )}
    </svg>
  );
}
