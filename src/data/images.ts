/* ============================================================
 * 📸 REGISTRO DE FOTOS — Donde Jeank
 * ------------------------------------------------------------
 * Para agregar o cambiar fotos SIN tocar el resto del sitio:
 *   1. Sube la imagen a /public/images/ con nombre en minúsculas,
 *      sin espacios ni tildes (ej. public/images/choripapa.jpg).
 *   2. Cambia (o agrega) la línea del producto en `productPhotos`
 *      usando el `id` del producto de src/data/restaurant.ts.
 * Si un producto no está aquí, se ve el placeholder.
 *
 * `borrowed: true` = foto PRESTADA de un plato parecido mientras llega
 * la foto propia. Cuando subas la foto propia, cambia `src` y borra `borrowed`.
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
  /** Foto prestada de un plato parecido (pendiente la foto propia) */
  borrowed?: boolean;
}

/** Clases de encuadre (aplican al <img> interno del ImagePlaceholder) */
export const focusClass: Record<PhotoFocus, string> = {
  center: "[&_img]:object-center",
  label: "[&_img]:object-[50%_60%]",
  low: "[&_img]:object-[50%_72%]",
};

/** Archivos disponibles en /public/images (un solo lugar para las rutas) */
const IMG = {
  // Platos (lote dic-2026)
  hamburguesa4x4: "/images/hamburguesa-4x4.jpg", //         "Burguer 4x4.jpeg"
  hamburguesaTriple: "/images/hamburguesa-triple.jpg", //   "Hamburguesa Triple.jpeg"
  hamburguesaMixta: "/images/hamburguesa-mixta.jpg", //     "Hamburguesa Mixta .jpeg" (lote 22-dic-2026)
  hamburguesaSuper: "/images/hamburguesa-super.jpg", //     "Hamburguesa Super.jpeg" (lote 22-dic-2026)
  // Foto anterior de "Hamburguesa Mixta, Super.jpeg": la siguen usando como
  // referencia la Hamburguesa Corriente y la Choriburger (sin foto propia aún)
  hamburguesaClasicaRef: "/images/hamburguesa-clasica-ref.jpg",
  desgranados: "/images/desgranados.jpg", //                "Desgranados.jpeg"
  choricriollo: "/images/choricriollo.jpg", //              "Choricriollo.jpeg"
  salchicriollo: "/images/salchicriollo.jpg", //            "Salchicriollo.jpg"
  salchipapaBarrio: "/images/salchipapa-barrio.jpg", //     "Salchipapa Barrio1.jpeg"
  superPapasLocas: "/images/super-papas-locas.jpg", //      "Super Papas Locas.jpeg"
  perroSuizo: "/images/perro-suizo-gratinado.jpg", //       "Perro Suizo Gratinado.jpeg"
  superPerra: "/images/super-perra.jpg", //                 "Super Perra.jpeg"
  // Platos (lote 22-dic-2026)
  choripapa: "/images/choripapa.jpg", //                    "Choripapa.jpeg"
  porcionPapa: "/images/porcion-de-papa.jpg", //            "Porción de Papa.jpeg"
  salchichoripapa: "/images/salchichoripapa.jpg", //        "Salchichoripapa.jpeg"
  salchilokura: "/images/salchilokura.jpg", //              "Salchilokura .jpeg"
  salchipapaClasica: "/images/salchipapa-clasica.jpg", //   "Salchipapa.jpeg"
  superPerroCorriente: "/images/super-perro-corriente.jpg", // "Super Perro Corriente.jpeg"
  superPerroMixto: "/images/super-perro-mixto.jpg", //      "Super Perro Mixto.jpeg"
  // Sedes y equipo
  sedeLocal: "/images/sede-local.jpg", //                   "local1.jpeg"
  foodTruck1: "/images/food-truck-1.jpg", //                "food truck1.jpg"
  foodTruck2: "/images/food-truck-2.jpg", //                "food truck2.jpeg"
  foodTruck3: "/images/food-truck-3.jpg", //                "food truck3.jpeg"
  equipoFoodtruck: "/images/equipo-foodtruck.jpg", //       "equipo1.jpeg"
  equipoSede: "/images/equipo-sede.jpg", //                 "equipo2.jpeg"
  // Salsas
  salsaPina: "/images/salsa-pina.jpg",
  salsaTartara: "/images/salsa-tartara.jpg",
  salsasDuo: "/images/salsas-duo.jpg",
} as const;

const own = (src: string, focus?: PhotoFocus): Photo => ({ src, focus });
const borrowed = (src: string, focus?: PhotoFocus): Photo => ({ src, focus, borrowed: true });

/** Fotos de productos (id del producto → foto) */
export const productPhotos: Record<string, Photo> = {
  // ---------- Tienda de salsas ----------
  "salsa-pina": {
    src: IMG.salsaPina,
    alt: { es: "Salsa de Piña Donde Jeank, empaque de 12 oz", en: "Donde Jeank Pineapple Sauce, 12 oz pouch" },
    focus: "label",
  },
  "salsa-tartara": {
    src: IMG.salsaTartara,
    alt: { es: "Salsa Tártara Donde Jeank, empaque", en: "Donde Jeank Tartar Sauce pouch" },
    focus: "label",
  },

  // ---------- Hamburguesas ----------
  "hamburguesa-4x4": own(IMG.hamburguesa4x4),
  "hamburguesa-triple": own(IMG.hamburguesaTriple),
  "hamburguesa-super": own(IMG.hamburguesaSuper), // "Hamburguesa Super.jpeg"
  "hamburguesa-mixta": own(IMG.hamburguesaMixta), // "Hamburguesa Mixta .jpeg"
  "hamburguesa-corriente": borrowed(IMG.hamburguesaClasicaRef), // Classic Burger (misma foto de antes)

  // ---------- Choriburgers ----------
  choriburger: borrowed(IMG.hamburguesaClasicaRef), // misma foto de antes
  "choriburger-mixta": borrowed(IMG.hamburguesa4x4),
  "choriburger-doble": borrowed(IMG.hamburguesaTriple),

  // ---------- Hamburguesas Gourmet ----------
  "honey-bacon": borrowed(IMG.hamburguesa4x4),
  "doble-honey-bacon": borrowed(IMG.hamburguesaTriple),

  // ---------- Desgranados (foto de la categoría) ----------
  "desgranado-salchipapa": own(IMG.desgranados),
  "desgranado-baconpapa": own(IMG.desgranados),
  "desgranado-tradicional": own(IMG.desgranados),
  "desgranado-choripapa": own(IMG.desgranados),

  // ---------- Salchipapas ----------
  salchipapa: own(IMG.salchipapaClasica), // "Salchipapa.jpeg"
  choripapa: own(IMG.choripapa), // "Choripapa.jpeg"
  "salchi-choripapa": own(IMG.salchichoripapa), // "Salchichoripapa.jpeg"
  choricriollo: own(IMG.choricriollo),
  salchicriollo: own(IMG.salchicriollo),
  salchilokura: own(IMG.salchilokura), // "Salchilokura .jpeg"

  // ---------- Perros ----------
  "super-perro-mixto": own(IMG.superPerroMixto), // "Super Perro Mixto.jpeg"
  "super-perro-corriente": own(IMG.superPerroCorriente), // "Super Perro Corriente.jpeg"
  "chori-perro-mixto": borrowed(IMG.superPerroMixto), // misma foto del Super Perro Mixto (pedido del cliente)
  "chori-perro-corriente": borrowed(IMG.perroSuizo),
  "super-perra": own(IMG.superPerra),
  porkdog: borrowed(IMG.superPerra),

  // ---------- Papas Locas ----------
  "papas-locas-mini": borrowed(IMG.salchipapaBarrio),
  "super-papas-locas": own(IMG.superPapasLocas),
  "papas-locas-criollas": borrowed(IMG.superPapasLocas),

  // ---------- Tunea tu Burger (adiciones) ----------
  "extra-tocineta": borrowed(IMG.salchipapaBarrio),
  "extra-papa-francesa": own(IMG.porcionPapa), // "Porción de Papa.jpeg"
  "extra-papas-criollas": borrowed(IMG.choricriollo, "low"),
  "extra-queso-fundido": borrowed(IMG.salchicriollo),
  "extra-salchiqueso": borrowed(IMG.perroSuizo),
  "extra-baconqueso": borrowed(IMG.superPerra),
  "extra-choriqueso": borrowed(IMG.choricriollo),
};

/** Fotos de secciones */
export const sectionPhotos = {
  // Bloque de historia de la tienda de salsas — adjunto "Salsas.jpeg"
  saucesDuo: {
    src: IMG.salsasDuo,
    alt: { es: "Salsa Tártara y Salsa de Piña Donde Jeank juntas", en: "Donde Jeank Tartar Sauce and Pineapple Sauce together" },
    focus: "label",
  } as Photo,
  // Sección "Nuestra historia"
  storyMain: {
    src: IMG.equipoSede,
    alt: { es: "Los fundadores de Donde Jeank frente al local de Orlando", en: "Donde Jeank founders in front of the Orlando restaurant" },
    focus: "center",
  } as Photo,
  storySecondary: {
    src: IMG.equipoFoodtruck,
    alt: { es: "Equipo y clientes de Donde Jeank en el food truck", en: "Donde Jeank team and guests at the food truck" },
    focus: "center",
  } as Photo,
};

/**
 * Foto principal del Hero (en orden de preferencia).
 * Cuando subas public/images/hero.jpg se usa sola; mientras no exista,
 * se muestra automáticamente la siguiente de la lista.
 */
export const heroPhotos: string[] = ["/images/hero.jpg", IMG.salchipapaBarrio, IMG.hamburguesa4x4];

/** Fotos de cada sede (id de la sede → galería; la primera es la principal) */
export const locationPhotos: Record<string, Photo[]> = {
  obt: [
    { src: IMG.sedeLocal, alt: { es: "Interior de la Sede Local OBT de Donde Jeank", en: "Inside the Donde Jeank OBT restaurant" } },
    { src: IMG.equipoSede, alt: { es: "Fachada de la Sede Local OBT", en: "Front of the OBT restaurant" }, focus: "low" },
  ],
  goldenrod: [
    { src: IMG.foodTruck1, alt: { es: "Food Truck Donde Jeank en Goldenrod", en: "Donde Jeank food truck at Goldenrod" } },
    { src: IMG.foodTruck2, alt: { es: "Food Truck Donde Jeank, vista lateral", en: "Donde Jeank food truck, side view" } },
    { src: IMG.foodTruck3, alt: { es: "Food Truck Donde Jeank, vista frontal", en: "Donde Jeank food truck, front view" } },
  ],
};

/** Foto de un producto (o undefined → placeholder) */
export const photoFor = (id: string): Photo | undefined => productPhotos[id];
