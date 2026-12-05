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
  MenuItem,
  MenuOptionGroup,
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
    phone: "908-590-2303",
    whatsapp: WHATSAPP_NUMBER,
    hours: goldenrodHours,
    image: undefined, // TODO: "/images/food-truck.jpg"
  },
];

/* ------------------------------------------------------------
 * 5. TIENDA / CARRITO — reglas de pedido
 * ---------------------------------------------------------- */
export const shop = {
  currency: "USD",
  /** Florida 6% + Orange County 0.5% = 6.5% (comida preparada). Ajusta si cambia. */
  taxRate: 0.065,
  taxLabel: "Impuesto estimado FL (6.5%)",
  /** Correo que recibe la factura/comanda de cada pedido */
  orderEmail: "djeankusa@gmail.com",
  /** Prefijo del número de orden → DJ-2026-1203-K7Q4M */
  orderPrefix: "DJ",
  delivery: {
    enabled: true,
    /** 0 = el costo se confirma por WhatsApp según la zona */
    fee: 0,
    note: "El costo del domicilio se confirma por WhatsApp según tu zona en Orlando.",
  },
  maxQuantityPerLine: 20,
  maxLines: 40,
  /** Cambia la versión si cambias la estructura del carrito (vacía carritos viejos) */
  storageKey: "dj-cart-v2", // v2: los frascos pasaron a la tienda de salsas (vacía carritos viejos)
  customerStorageKey: "dj-customer-v1",
};

/* ------------------------------------------------------------
 * 6. MENÚ / CATÁLOGO — precios en USD (editar libremente)
 * FOTOS: cuando la foto exista en /public/images, agrega
 *   image: "/images/menu/perro-jeank.jpg"
 * Si no hay `image`, se muestra el placeholder sin romper el diseño.
 * ---------------------------------------------------------- */

/* Grupos de opciones reutilizables */
const salsasExtra: MenuOptionGroup = {
  id: "salsas",
  name: "Salsas extra de la casa",
  type: "multiple",
  max: 4,
  options: [
    { id: "tartara", name: "Salsa Tártara", price: 0.75 },
    { id: "pina", name: "Salsa de Piña", price: 0.75 },
    { id: "rosada", name: "Salsa Rosada", price: 0.5 },
    { id: "ajo", name: "Salsa de Ajo", price: 0.5 },
  ],
};

const adicionesHamburguesa: MenuOptionGroup = {
  id: "adiciones",
  name: "Adiciones",
  type: "multiple",
  max: 5,
  options: [
    { id: "doble-carne", name: "Doble carne", price: 3.5 },
    { id: "tocineta", name: "Tocineta extra", price: 1.5 },
    { id: "queso", name: "Queso extra", price: 1.0 },
    { id: "huevo", name: "Huevo frito", price: 1.0 },
    { id: "maduro", name: "Maduro", price: 1.5 },
  ],
};

const adicionesPerro: MenuOptionGroup = {
  id: "adiciones",
  name: "Adiciones",
  type: "multiple",
  max: 5,
  options: [
    { id: "tocineta", name: "Tocineta", price: 1.5 },
    { id: "queso", name: "Queso gratinado", price: 1.5 },
    { id: "codorniz", name: "Huevitos de codorniz", price: 1.5 },
    { id: "maiz", name: "Maíz tierno", price: 1.0 },
    { id: "ripio", name: "Papita ripio extra", price: 0.5 },
  ],
};

const bebidaCombo: MenuOptionGroup = {
  id: "bebida",
  name: "Bebida del combo",
  type: "single",
  required: true,
  options: [
    { id: "colombiana", name: "Colombiana", price: 0 },
    { id: "manzana", name: "Postobón Manzana", price: 0 },
    { id: "pony", name: "Pony Malta", price: 0 },
    { id: "coca", name: "Coca-Cola", price: 0 },
    { id: "jugo", name: "Jugo natural", price: 2.0 },
  ],
};

export const menu: MenuCategory[] = [
  {
    id: "hamburguesas",
    name: "Hamburguesas",
    description: "Carne a la plancha, pan suave y todo el sabor del barrio.",
    icon: "beef",
    items: [
      {
        id: "hamburguesa-callejera",
        name: "Hamburguesa Callejera",
        description: "Carne a la plancha, tocineta, queso, huevo, lechuga, tomate, papita ripio y salsa de piña.",
        price: 13.99,
        tags: ["Original Recipe"],
        optionGroups: [adicionesHamburguesa, salsasExtra],
      },
      {
        id: "hamburguesa-doble",
        name: "Hamburguesa Jeank Doble",
        description: "Doble carne, doble queso, tocineta crocante, maduro y nuestras salsas de la casa.",
        price: 16.99,
        tags: ["Popular"],
        optionGroups: [adicionesHamburguesa, salsasExtra],
      },
      {
        id: "hamburguesa-pollo",
        name: "Hamburguesa de Pollo",
        description: "Pechuga apanada, queso, lechuga, tomate y salsa tártara.",
        price: 12.99,
        optionGroups: [adicionesHamburguesa, salsasExtra],
      },
    ],
  },
  {
    id: "perros",
    name: "Perros y Salchipapas",
    description: "Los clásicos de la esquina, como en Colombia.",
    icon: "sandwich",
    items: [
      {
        id: "perro-jeank",
        name: "Perro Jeank",
        description: "Salchicha en pan suave, papita ripio, queso derretido, piña y nuestras salsas de la casa.",
        price: 9.99,
        tags: ["Popular", "Original Recipe"],
        optionGroups: [adicionesPerro, salsasExtra],
      },
      {
        id: "perro-suizo",
        name: "Perro Suizo Gratinado",
        description: "Salchicha suiza gigante, mozzarella gratinada, maíz, tocineta y huevitos de codorniz.",
        price: 12.99,
        tags: ["Nuevo"],
        optionGroups: [adicionesPerro, salsasExtra],
      },
      {
        id: "salchipapa",
        name: "Salchipapa del Barrio",
        description: "Papas doradas, salchicha en rodajas, queso costeño y bañada en salsa rosada y tártara.",
        price: 11.99,
        tags: ["Popular"],
        optionGroups: [adicionesPerro, salsasExtra],
      },
    ],
  },
  {
    id: "combos",
    name: "Combos",
    description: "Plato + papas + bebida. El antojo completo.",
    icon: "package",
    items: [
      {
        id: "combo-perro",
        name: "Combo Perro Jeank",
        description: "Perro Jeank + papas fritas + bebida a elección.",
        price: 14.99,
        tags: ["Combo", "Popular"],
        optionGroups: [bebidaCombo, adicionesPerro, salsasExtra],
      },
      {
        id: "combo-callejero",
        name: "Combo Callejero",
        description: "Hamburguesa Callejera + papas fritas + bebida a elección.",
        price: 18.49,
        tags: ["Combo"],
        optionGroups: [bebidaCombo, adicionesHamburguesa, salsasExtra],
      },
      {
        id: "picada-familiar",
        name: "Picada Familiar",
        description: "Chorizo, chicharrón, res, pollo, papa criolla, arepitas y patacones. Para 3–4 personas.",
        price: 34.99,
        tags: ["Para compartir"],
        optionGroups: [salsasExtra],
      },
    ],
  },
  {
    id: "acompanamientos",
    name: "Acompañamientos y Bebidas",
    description: "Pa’l lado y pa’ bajar el antojo.",
    icon: "cup-soda",
    items: [
      {
        id: "papas",
        name: "Papas Fritas",
        description: "Crocantes por fuera, suaves por dentro.",
        price: 3.99,
        optionGroups: [
          {
            id: "tamano",
            name: "Tamaño",
            type: "single",
            required: true,
            options: [
              { id: "regular", name: "Regular", price: 0 },
              { id: "grande", name: "Grande", price: 2.0 },
            ],
          },
          salsasExtra,
        ],
      },
      {
        id: "patacones",
        name: "Patacones con Hogao",
        description: "Tres patacones crocantes con hogao casero.",
        price: 5.99,
      },
      {
        id: "arepa-queso",
        name: "Arepa con Queso",
        description: "Arepa asada con mantequilla y queso derretido.",
        price: 3.99,
      },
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
        description: "Hecho al momento con fruta de verdad.",
        price: 4.99,
        optionGroups: [
          {
            id: "sabor",
            name: "Sabor",
            type: "single",
            required: true,
            options: [
              { id: "mango", name: "Mango", price: 0 },
              { id: "maracuya", name: "Maracuyá", price: 0 },
              { id: "lulo", name: "Lulo", price: 0 },
              { id: "mora", name: "Mora", price: 0 },
            ],
          },
          {
            id: "base",
            name: "Preparación",
            type: "single",
            required: true,
            options: [
              { id: "agua", name: "En agua", price: 0 },
              { id: "leche", name: "En leche", price: 0.5 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "salsas",
    name: "Salsas de la Casa",
    description: "Porciones de 2 oz para acompañar tu pedido. ¿En frasco o con envío a todo EE. UU.? Mira la tienda de salsas.",
    icon: "droplets",
    items: [
      {
        id: "salsa-tartara",
        name: "Salsa Tártara",
        description: "Cremosa, con pepinillo y hierbas. La que le da el sabor Jeank a todo. Porción 2 oz.",
        price: 1.5,
        tags: ["Original Recipe", "Popular"],
      },
      {
        id: "salsa-pina",
        name: "Salsa de Piña",
        description: "Dulce, espesa y tropical. El secreto del perro colombiano. Porción 2 oz.",
        price: 1.5,
        tags: ["Original Recipe"],
      },
      {
        id: "salsa-rosada",
        name: "Salsa Rosada",
        description: "El clásico de clásicos. Perfecta para las papas. Porción 2 oz.",
        price: 1.25,
      },
      {
        id: "salsa-ajo",
        name: "Salsa de Ajo",
        description: "Intensa, cremosa y adictiva. Porción 2 oz.",
        price: 1.25,
      },
    ],
  },
];

/* ------------------------------------------------------------
 * 6b. TIENDA DE SALSAS — frascos con envío a todo EE. UU.
 * Estos productos también se pueden pedir para Pickup o Delivery.
 * FOTOS: agrega image: "/images/salsas/tartara.jpg" cuando exista.
 * weightOz = peso de ENVÍO (frasco + vidrio + protección), no el contenido.
 * ---------------------------------------------------------- */
const presentacionFrasco = (precio16ozExtra: number): MenuOptionGroup => ({
  id: "size",
  name: "Presentación",
  type: "single",
  required: true,
  options: [
    { id: "8oz", name: "Frasco 8 oz", price: 0, weightOz: 16 },
    { id: "16oz", name: "Frasco 16 oz", price: precio16ozExtra, weightOz: 28 },
  ],
});

export const sauceShop = {
  title: "Más de 32 años de",
  titleHighlight: "receta original",
  story: [
    "Desde 1994, en el carrito de Bucaramanga, la gente no volvía solo por el perro: volvía por las salsas. La tártara cremosa y la de piña dulce y espesa se hacían cada mañana con la misma receta, y nadie más sabía prepararlas igual.",
    "Más de 32 años después, la receta no ha cambiado ni un gramo. Las seguimos preparando en Orlando en pequeños lotes, como en el barrio.",
    "Ahora puedes llevarlas a tu casa o pedirlas con envío a cualquier parte de Estados Unidos, para que el sabor Jeank llegue a tu mesa donde estés.",
  ],
  highlights: [
    { value: "1994", label: "Receta original" },
    { value: "32+", label: "Años de sabor" },
    { value: "50", label: "Estados con envío" },
  ],
  /** TODO: foto real de los frascos, ej. "/images/salsas/frascos.jpg" */
  storyImage: undefined as string | undefined,
  products: [
    {
      id: "frasco-tartara",
      name: "Salsa Tártara",
      description: "Cremosa, con pepinillo y hierbas. La que le da el sabor Jeank a todo.",
      price: 7.99,
      tags: ["Original Recipe", "Popular"],
      optionGroups: [presentacionFrasco(5.0)],
      shippable: true,
      requiresCold: true,
      shopEnabled: true,
    },
    {
      id: "frasco-pina",
      name: "Salsa de Piña",
      description: "Dulce, espesa y tropical. El secreto mejor guardado del perro colombiano.",
      price: 7.99,
      tags: ["Original Recipe"],
      optionGroups: [presentacionFrasco(5.0)],
      shippable: true,
      // Si la receta necesita refrigeración, cambia a true para cobrar empaque frío
      requiresCold: false,
      shopEnabled: true,
    },
    {
      id: "frasco-rosada",
      name: "Salsa Rosada",
      description: "El clásico de clásicos. Suave y perfecta para papas y perros.",
      price: 6.99,
      optionGroups: [presentacionFrasco(4.5)],
      shippable: true,
      requiresCold: true,
      shopEnabled: true,
    },
    {
      id: "frasco-ajo",
      name: "Salsa de Ajo",
      description: "Intensa, cremosa y adictiva. Para los que no le temen al sabor.",
      price: 6.99,
      optionGroups: [presentacionFrasco(4.5)],
      shippable: true,
      requiresCold: true,
      shopEnabled: true,
    },
    {
      id: "pack-original",
      name: "Pack Original",
      description: "Tártara + Piña en frasco de 16 oz. Las dos de la receta de 1994, juntas.",
      price: 23.99,
      tags: ["Popular"],
      weightOz: 56,
      shippable: true,
      requiresCold: true,
      shopEnabled: true,
    },
  ] satisfies MenuItem[] as MenuItem[],
};

/* ------------------------------------------------------------
 * 6c. ENVÍO NACIONAL (paquetería desde Orlando, FL)
 * ⚠️ Tarifas de REFERENCIA: ajústalas con tus tarifas reales de
 * USPS / UPS / FedEx. Costo = base de la zona + (libras × tarifa por lb)
 * + empaque frío si alguna salsa lo necesita.
 * ---------------------------------------------------------- */
export const shippingConfig = {
  enabled: true,
  originZip: "32837",
  /** Envío gratis desde este subtotal de salsas (null = desactivado). No aplica a la zona 6. */
  freeShippingThreshold: 75 as number | null,
  /** Caja térmica + gel refrigerante, por envío */
  coldPackFee: 6.0,
  /** Peso máximo por pedido; más pesado → cotizar por WhatsApp */
  maxWeightLb: 20,
  /** Cobrar el impuesto de FL solo si el destino es Florida */
  floridaTaxOnlyInState: true,
  /** Días de despacho (las salsas con empaque frío no se despachan antes del fin de semana) */
  dispatchNote: "Despachamos de lunes a miércoles desde Orlando, FL. Las salsas cremosas viajan en caja térmica con gel refrigerante.",
  paymentNote: "Te enviamos el link de pago por WhatsApp y despachamos cuando se confirme el pago.",
  zones: [
    { zone: 1, label: "Florida", base: 7.99, perLb: 1.0, eta: [1, 2] as [number, number], states: ["FL"] },
    { zone: 2, label: "Sureste cercano", base: 8.99, perLb: 1.25, eta: [2, 3] as [number, number], states: ["GA", "AL", "SC"] },
    { zone: 3, label: "Sureste", base: 9.99, perLb: 1.5, eta: [2, 4] as [number, number], states: ["NC", "TN", "MS", "LA", "KY", "VA", "WV", "AR"] },
    {
      zone: 4, label: "Centro y Noreste", base: 11.99, perLb: 1.75, eta: [3, 5] as [number, number],
      states: ["TX", "OK", "MO", "IL", "IN", "OH", "PA", "MD", "DE", "DC", "NJ", "NY", "CT", "RI", "MA", "VT", "NH", "ME", "MI", "WI", "IA", "KS", "NE", "MN"],
    },
    {
      zone: 5, label: "Oeste", base: 13.99, perLb: 2.25, eta: [4, 6] as [number, number],
      states: ["ND", "SD", "CO", "NM", "WY", "MT", "ID", "UT", "AZ", "NV", "CA", "OR", "WA"],
    },
    { zone: 6, label: "Alaska y Hawái", base: 29.99, perLb: 4.0, eta: [5, 8] as [number, number], states: ["AK", "HI"] },
  ],
};

/* ------------------------------------------------------------
 * 7. RESEÑAS
 * ⚠️ Estas son reseñas de EJEMPLO para el diseño. Reemplázalas por
 * reseñas reales (copiadas con permiso de Google) y pon
 * isPlaceholder: false. No publiques reseñas inventadas.
 * ---------------------------------------------------------- */
export const reviews: Review[] = [
  {
    id: "r1",
    author: "Citlally Rubio",
    rating: 5,
    text: "Este fin de semana vinimos an Orlando desde Houston, y lo primero que hicimos fue parar en este lugar colombiano. ¡Y qué buena decisión!",
    source: "Google",
    isPlaceholder: false,
  },
  {
    id: "r2",
    author: "Arnaldo Rebolledo",
    rating: 5,
    text: "Primera vez visitando este lugar y la verdad que fue muy bueno. Debo destacar la atención de Katiuska la cual fue excelente, nos preguntó si era la primera vez que los visitábamos, que tipo de comida nos gusta y nos hizo recomendaciones",
    source: "Google",
    isPlaceholder: false,
  },
  {
    id: "r3",
    author: "Jeimy Martinez",
    rating: 5,
    text: "En realidad si quieren comer una excelente Hamburguesa, o hot dog lleno de mucho sabor y preparados con mucho amor porque se siente en el primer bocado este es el lugar ideal muchas gracias. Nos sentimos muy felices de su comida.",
    source: "Google",
    isPlaceholder: false,
  },
  {
    id: "r4",
    author: "Camila Jimenez",
    rating: 5,
    text: "Hoy vine a comer por primera vez! La atencion de Justin y de Alejandro fue increible! La comida es deliciosaaaaa y las porciones muy grandes! Espero volver pronto",
    source: "Google",
    isPlaceholder: false,
  },
  {
    id: "r5",
    author: "Fernando Rios",
    rating: 5,
    text: "Riquísimo!!! Si algo amo de la comida y las promociones es que se sirva lo que se promociona y así es aquí! Sabor de principio a fin!!!",
    source: "Google",
    isPlaceholder: false,
  },
  {
    id: "r6",
    author: "Edwin Hoyos (edhyos)",
    rating: 5,
    text: "Excelente experiencia en Donde Jean'k. La comida estuvo espectacular, con un sabor increíble y porciones generosas. El servicio al cliente fue fenomenal desde el primer momento. Un lugar que definitivamente vale la pena visitar. Volvere pronto.",
    source: "Google",
    isPlaceholder: false,
  },
];

export const googleReviews = {
  /** TODO: link "Escribir reseña" de Google Business Profile o Google Maps */
  writeReviewUrl: "https://www.google.com/maps/search/?api=1&query=Donde+Jean%27k+Usa+12531+S+Orange+Blossom+Trl+Orlando+FL+32837",
  rating: 4.8,
  totalReviews: 413,
};
/* ------------------------------------------------------------
 * 7b. CLUB JEANK — plan de fidelización (Clubify)
 * Tarjeta de sellos: el cliente se inscribe con nombre y WhatsApp
 * y suma sellos desde su primera visita.
 * ---------------------------------------------------------- */
export const loyaltyProgram = {
  name: "Club Jeank",
  provider: "Clubify",
  /** Enlace oficial de inscripción / acceso */
  url: "https://soyclubify.com/c/d2d89f54-1065-447c-911e-ecd291cf49af",
  cta: "Inscríbete o entra al Club",
  stamps: 10, // solo para el dibujo de la tarjeta; ajústalo a tu programa
  perks: [
    { icon: "stamp", title: "Suma sellos desde tu primera visita", text: "Cada compra te acerca a tu premio. Tu tarjeta vive en tu celular." },
    { icon: "cake", title: "Regalo de cumpleaños", text: "Déjanos tu fecha y te enviamos un regalo el día de tu cumple." },
    { icon: "bell", title: "Promos para miembros", text: "Entérate primero de combos, salsas nuevas y descuentos." },
  ] as const,
};

/* ------------------------------------------------------------
 * 8. NAVEGACIÓN
 * ---------------------------------------------------------- */
export const navLinks = [
  { label: "Delivery", href: "#delivery" },
  { label: "Menú", href: "#menu" },
  { label: "Salsas", href: "#salsas" },
  { label: "Ubicaciones", href: "#ubicaciones" },
  { label: "Historia", href: "#historia" },
  { label: "Videos", href: "#videos" },
  { label: "Club Jeank", href: "#club" },
];

/* ------------------------------------------------------------
 * 9. HISTORIA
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

