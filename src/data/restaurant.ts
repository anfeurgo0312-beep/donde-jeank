/* ============================================================
 * ⚙️  CONFIGURACIÓN CENTRAL — DONDE JEANK FAST FOOD
 * ------------------------------------------------------------
 * Edita SOLO este archivo para cambiar precios, horarios,
 * links de delivery, redes sociales, reseñas o textos clave.
 * Busca "TODO" para ver lo que falta reemplazar con datos reales.
 * ============================================================ */

import type {
  DeliveryPlatform,
  Location,
  MediaVideo,
  MenuCategory,
  Review,
  WeeklyHours,
} from "@/types";

/* ------------------------------------------------------------
 * 1. MARCA
 * ---------------------------------------------------------- */
export const brand = {
  name: "Donde Jeank",
  fullName: "Donde Jeank Fast Food",
  since: 1994,
  tagline: "Nos traemos el barrio a la USA",
  badge: "Since 1994 · Original Recipe",
  description:
    "Comida rápida colombiana de barrio, con receta original desde 1994. Perros, salchipapas, hamburguesas y nuestras salsas de la casa, ahora en Orlando, FL.",
  /** TODO: coloca el logo real en /public/images/logo.png y cambia a "/images/logo.png" */
  logo: null as string | null,
  timezone: "America/New_York", // Orlando, FL
  url: "https://dondejeank.com", // TODO: dominio real
} as const;

/* ------------------------------------------------------------
 * 2. CONTACTO Y REDES
 * ---------------------------------------------------------- */
const WHATSAPP_NUMBER = "15512211788";

export const contact = {
  phoneDisplay: "551-221-1788",
  phoneHref: "tel:+15512211788",
  whatsappNumber: WHATSAPP_NUMBER,
  whatsappUrl: (message = "¡Hola Donde Jeank! Quiero hacer un pedido 🌭") =>
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
  email: "hola@dondejeank.com", // TODO: email real (o elimínalo)
};

export const socials = {
  instagram: {
    handle: "@dondejeank.usa",
    url: "https://www.instagram.com/dondejeank.usa",
  },
  tiktok: {
    handle: "@donde.jeank.usa",
    url: "https://www.tiktok.com/@donde.jeank.usa",
  },
  youtube: {
    handle: "@tatanfue",
    url: "https://www.youtube.com/@tatanfue",
  },
};

/* ------------------------------------------------------------
 * 2b. VIDEOS (YouTube, Shorts o archivos propios)
 * El PRIMER video del arreglo es el destacado al cargar la página.
 * Para agregar más, copia un bloque y cambia id, youtubeId y textos.
 * ---------------------------------------------------------- */
export const youtube = {
  channelUrl: socials.youtube.url,
  channelHandle: socials.youtube.handle,
  channelName: "Tatanfue",
  title: "El sabor de Bucaramanga",
  titleHighlight: "en Orlando",
  description:
    "Mira cómo se vive Donde Jeank en Orlando: la historia que empezó en Bucaramanga, la tártara y la piña de la receta original, y el salto al food truck. Dale play y visita el canal para ver más.",
};

export const videos: MediaVideo[] = [
  {
    id: "historia-donde-jeank",
    title: "De Bucaramanga a Orlando: la historia de Donde Jeank",
    description:
      "Cómo un fast food pionero de Bucaramanga cruzó a Estados Unidos con su receta original, sus salsas de la casa y el sabor de barrio intacto.",
    kind: "video", // si resulta ser un Short, cámbialo a "short"
    provider: "youtube",
    youtubeId: "ll5gwX_P0ZY",
    label: "Destacado",
  },

  /* ---- Reportaje propio (cuando lo tengas listo) ----
   * Opción A (recomendada): súbelo a YouTube y usa provider "youtube".
   * Opción B: coloca el archivo en /public/videos (comprimido, < 50 MB)
   * y descomenta este bloque.
  {
    id: "reportaje-orlando",
    title: "Reportaje: Donde Jeank en Orlando",
    description:
      "Del sabor de Bucaramanga y Cañaveral a Orlando: la tártara, la piña y el salto al food truck.",
    kind: "video",
    provider: "file",
    src: "/videos/reportaje-donde-jeank.mp4",
    poster: "/images/reportaje-poster.jpg",
    label: "Reportaje",
  },
  */

  /* ---- Ejemplo de Short ----
  {
    id: "short-salchipapa",
    title: "Así sale una salchipapa del barrio",
    description: "Treinta segundos de puro antojo.",
    kind: "short",
    provider: "youtube",
    youtubeId: "PEGA_AQUI_EL_ID",
    label: "Short",
  },
  */
];

/* ------------------------------------------------------------
 * 3. DELIVERY — pega aquí los links reales de cada tienda
 * ---------------------------------------------------------- */
export const deliveryPlatforms: DeliveryPlatform[] = [
  {
    id: "doordash",
    name: "DoorDash",
    url: "https://www.doordash.com/", // TODO: link directo a la tienda en DoorDash
    tagline: "Pide ahora y recíbelo calientico",
    accent: "#FF3008",
  },
  {
    id: "ubereats",
    name: "Uber Eats",
    url: "https://www.ubereats.com/", // TODO: link directo a la tienda en Uber Eats
    tagline: "Del barrio a tu puerta en minutos",
    accent: "#06C167",
  },
];

/* ------------------------------------------------------------
 * 4. SEDES Y HORARIOS
 * Formato 24h "HH:MM". Índice 0 = Domingo … 6 = Sábado.
 * Si "close" es menor que "open" (ej. 12:00 → 01:00), cruza la medianoche.
 * ---------------------------------------------------------- */
const obtHours: WeeklyHours = [
  { open: "12:00", close: "23:30" }, // Domingo
  { open: "12:00", close: "23:30" }, // Lunes
  null, //                              Martes — cerrado
  { open: "12:00", close: "23:30" }, // Miércoles
  { open: "12:00", close: "23:30" }, // Jueves
  { open: "12:00", close: "01:00" }, // Viernes (hasta la 1 A.M.)
  { open: "12:00", close: "01:00" }, // Sábado  (hasta la 1 A.M.)
];

const goldenrodHours: WeeklyHours = [
  { open: "16:00", close: "23:30" }, // Domingo
  null, //                              Lunes — cerrado
  { open: "18:00", close: "23:30" }, // Martes
  { open: "18:00", close: "23:30" }, // Miércoles
  { open: "18:00", close: "23:30" }, // Jueves
  { open: "18:00", close: "23:30" }, // Viernes
  { open: "16:00", close: "23:30" }, // Sábado
];

export const locations: Location[] = [
  {
    id: "obt",
    name: "Sede Local OBT",
    type: "restaurant",
    badge: "Restaurante",
    address: {
      street: "12531 S Orange Blossom Trail",
      city: "Orlando",
      state: "FL",
      zip: "32837",
    },
    phone: contact.phoneDisplay,
    whatsapp: WHATSAPP_NUMBER,
    hours: obtHours,
    image: undefined, // TODO: "/images/sede-obt.jpg"
  },
  {
    id: "goldenrod",
    name: "Food Truck Goldenrod",
    type: "food-truck",
    badge: "Food Truck",
    address: {
      street: "4725 Old Goldenrod Rd",
      city: "Orlando",
      state: "FL",
      zip: "32822",
    },
    phone: contact.phoneDisplay,
    whatsapp: WHATSAPP_NUMBER,
    hours: goldenrodHours,
    image: undefined, // TODO: "/images/food-truck.jpg"
  },
];

/* ------------------------------------------------------------
 * 5. MENÚ — precios en USD (datos de ejemplo, editar libremente)
 * ---------------------------------------------------------- */
export const menu: MenuCategory[] = [
  {
    id: "rapida",
    name: "Comida Rápida",
    description: "Los clásicos del barrio, como en Colombia.",
    icon: "sandwich",
    items: [
      {
        id: "perro-jeank",
        name: "Perro Jeank",
        description:
          "Salchicha americana en pan suave, papita ripio crocante, queso derretido, piña y nuestras salsas de la casa.",
        price: 9.99,
        tags: ["Popular", "Original Recipe"],
      },
      {
        id: "salchipapa",
        name: "Salchipapa del Barrio",
        description:
          "Papas fritas doradas, salchicha en rodajas, queso costeño rallado y bañada en salsa rosada y tártara.",
        price: 11.99,
        tags: ["Popular"],
      },
      {
        id: "hamburguesa",
        name: "Hamburguesa Callejera",
        description:
          "Carne a la plancha, tocineta, queso, huevo frito, lechuga, tomate, papita ripio y salsa de piña.",
        price: 13.99,
        tags: ["Original Recipe"],
      },
      {
        id: "chuzo",
        name: "Chuzo Desgranado",
        description:
          "Pollo y res a la parrilla sobre maíz tierno, queso gratinado, tocineta y lluvia de salsas.",
        price: 14.99,
      },
    ],
  },
  {
    id: "especiales",
    name: "Especiales",
    description: "Para compartir (o no).",
    icon: "flame",
    items: [
      {
        id: "picada",
        name: "Picada Familiar",
        description:
          "Chorizo, morcilla, chicharrón, carne de res, pollo, papa criolla, arepitas y patacones. Para 3–4 personas.",
        price: 34.99,
        tags: ["Popular"],
      },
      {
        id: "perro-suizo",
        name: "Perro Suizo Gratinado",
        description:
          "Salchicha suiza gigante, queso mozzarella gratinado, maíz, tocineta y huevitos de codorniz.",
        price: 12.99,
        tags: ["Nuevo"],
      },
      {
        id: "patacon",
        name: "Patacón Montado",
        description:
          "Patacón crocante cargado con carne desmechada, hogao, queso y guacamole.",
        price: 12.49,
        tags: ["Original Recipe"],
      },
    ],
  },
  {
    id: "salsas",
    name: "Salsas de la Casa",
    description: "La receta original desde 1994. Muy pronto en frasco para llevar.",
    icon: "droplets",
    items: [
      {
        id: "salsa-tartara",
        name: "Salsa Tártara",
        description:
          "Cremosa, con un toque de pepinillo y hierbas. La que le da el sabor Jeank a todo.",
        price: 1.5,
        tags: ["Original Recipe", "Popular"],
        shopEnabled: true, // Fase 2
        size: "Porción 2 oz",
      },
      {
        id: "salsa-pina",
        name: "Salsa de Piña",
        description:
          "Dulce, espesa y tropical. El secreto mejor guardado del perro colombiano.",
        price: 1.5,
        tags: ["Original Recipe"],
        shopEnabled: true, // Fase 2
        size: "Porción 2 oz",
      },
      {
        id: "salsa-rosada",
        name: "Salsa Rosada",
        description: "El clásico de clásicos. Suave y perfecta para las papas.",
        price: 1.25,
        shopEnabled: true,
        size: "Porción 2 oz",
      },
      {
        id: "salsa-ajo",
        name: "Salsa de Ajo",
        description: "Intensa, cremosa y adictiva.",
        price: 1.25,
        tags: ["Picante"],
        shopEnabled: true,
        size: "Porción 2 oz",
      },
    ],
  },
  {
    id: "bebidas",
    name: "Bebidas",
    description: "Pa’ bajar el antojo.",
    icon: "cup-soda",
    items: [
      {
        id: "colombiana",
        name: "Colombiana",
        description: "La gaseosa de la casa, bien fría.",
        price: 2.99,
        tags: ["Popular"],
      },
      {
        id: "manzana",
        name: "Postobón Manzana",
        description: "Sabor a infancia en cada sorbo.",
        price: 2.99,
      },
      {
        id: "pony",
        name: "Pony Malta",
        description: "Malta colombiana, la compañera ideal del perro.",
        price: 2.99,
      },
      {
        id: "jugo",
        name: "Jugo Natural",
        description: "Mango, maracuyá, lulo o mora. En agua o en leche.",
        price: 4.99,
        tags: ["Nuevo"],
      },
    ],
  },
];

/* ------------------------------------------------------------
 * 6. RESEÑAS
 * ⚠️ Estas son reseñas de EJEMPLO para el diseño. Reemplázalas por
 * reseñas reales (copiadas con permiso de Google) y pon
 * isPlaceholder: false. No publiques reseñas inventadas.
 * ---------------------------------------------------------- */
export const reviews: Review[] = [
  {
    id: "r1",
    author: "Cliente de ejemplo",
    rating: 5,
    text: "Aquí va una reseña real de Google. Reemplaza este texto con la opinión de un cliente.",
    source: "Google",
    isPlaceholder: true,
  },
  {
    id: "r2",
    author: "Cliente de ejemplo",
    rating: 5,
    text: "Espacio para una segunda reseña destacada. Ideal: menciona un plato y una sede.",
    source: "Google",
    isPlaceholder: true,
  },
  {
    id: "r3",
    author: "Cliente de ejemplo",
    rating: 5,
    text: "Espacio para una tercera reseña. También puedes usar comentarios de Instagram o TikTok.",
    source: "Google",
    isPlaceholder: true,
  },
];

export const googleReviews = {
  /** TODO: link "Escribir reseña" de Google Business Profile (g.page/r/XXXX/review) */
  writeReviewUrl: "https://www.google.com/maps/search/?api=1&query=Donde+Jeank+Fast+Food+Orlando",
  rating: 4.9, // TODO: rating real
  totalReviews: 0, // TODO: total real (0 lo oculta)
};

/* ------------------------------------------------------------
 * 7. NAVEGACIÓN
 * ---------------------------------------------------------- */
export const navLinks = [
  { label: "Delivery", href: "#delivery" },
  { label: "Menú", href: "#menu" },
  { label: "Ubicaciones", href: "#ubicaciones" },
  { label: "Historia", href: "#historia" },
  { label: "Videos", href: "#videos" },
  { label: "Club Jeank", href: "#club" },
];

/* ------------------------------------------------------------
 * 8. HISTORIA
 * ---------------------------------------------------------- */
export const story = {
  title: "Del barrio a Orlando",
  paragraphs: [
    "Todo empezó en 1994, en una esquina de barrio en Colombia, con una plancha, un carrito y una receta que no se negociaba. Los vecinos hacían fila por un perro bien servido y por unas salsas que nadie más sabía hacer.",
    "Treinta años después, la receta sigue siendo la misma. La trajimos en la maleta a Orlando, FL, para que cada colombiano y cada latino en la USA sienta ese sabor de casa, y para que todos los demás descubran por qué hacíamos fila.",
    "Hoy nos encuentras en nuestro local de Orange Blossom Trail y en el food truck de Goldenrod. Misma sazón, mismas salsas de la casa, mismo corazón de barrio.",
  ],
  stats: [
    { value: "1994", label: "Receta original" },
    { value: "2", label: "Sedes en Orlando" },
    { value: "100%", label: "Sabor de barrio" },
  ],
  /** TODO: fotos reales en /public/images */
  images: {
    main: undefined as string | undefined, // "/images/equipo.jpg"
    secondary: undefined as string | undefined, // "/images/food-truck-noche.jpg"
  },
};
