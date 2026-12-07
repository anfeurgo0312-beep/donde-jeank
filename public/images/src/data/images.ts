/* ============================================================
 * 📸 REGISTRO DE FOTOS — Donde Jeank
 * ------------------------------------------------------------
 * Para agregar fotos POR ETAPAS sin tocar el resto del sitio:
 *   1. Sube la imagen a /public/images/ con nombre en minúsculas,
 *      sin espacios ni tildes (ej. public/images/hamburguesa-4x4.jpg).
 *   2. Agrega una línea en `productPhotos` con el id del producto
 *      (el `id` que aparece en src/data/restaurant.ts).
 * Si un producto no está aquí, se sigue viendo el placeholder.
 *
 * `focus` elige qué parte de la foto se ve cuando la tarjeta la recorta:
 *   "center" (centro) · "label" (un poco más abajo: etiqueta del empaque) · "low"
 * ============================================================ */

export type PhotoFocus = "center" | "label" | "low";

export interface Photo {
  src: string;
  /** Texto alternativo opcional; si falta se usa el nombre del producto */
  alt?: { es: string; en: string };
  focus?: PhotoFocus;
}

/** Clases de encuadre (aplican al <img> interno del ImagePlaceholder) */
export const focusClass: Record<PhotoFocus, string> = {
  center: "[&_img]:object-center",
  label: "[&_img]:object-[50%_60%]",
  low: "[&_img]:object-[50%_72%]",
};

/** Fotos de productos (id del producto → foto) */
export const productPhotos: Record<string, Photo> = {
  // Tienda de salsas — adjunto "Salsa Piña.jpeg"
  "frasco-pina": {
    src: "/images/salsa-pina.jpg",
    alt: { es: "Salsa de Piña Donde Jeank, empaque de 12 oz", en: "Donde Jeank Pineapple Sauce, 12 oz pouch" },
    focus: "label",
  },
  // Tienda de salsas — adjunto "Salsa Tartara.jpeg"
  "frasco-tartara": {
    src: "/images/salsa-tartara.jpg",
    alt: { es: "Salsa Tártara Donde Jeank, empaque", en: "Donde Jeank Tartar Sauce pouch" },
    focus: "label",
  },
  // Próximas fotos del menú, por ejemplo:
  // "hamburguesa-4x4": { src: "/images/hamburguesa-4x4.jpg" },
};

/** Fotos de secciones */
export const sectionPhotos = {
  // Bloque de historia de la tienda de salsas — adjunto "Salsas.jpeg"
  saucesDuo: {
    src: "/images/salsas-duo.jpg",
    alt: { es: "Salsa Tártara y Salsa de Piña Donde Jeank juntas", en: "Donde Jeank Tartar Sauce and Pineapple Sauce together" },
    focus: "label",
  } as Photo,
};

/** Foto de un producto (o undefined → placeholder) */
export const photoFor = (id: string): Photo | undefined => productPhotos[id];
