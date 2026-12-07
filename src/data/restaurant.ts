/* ============================================================
 * ⚙️  CONFIGURACIÓN CENTRAL — DONDE JEANK FAST FOOD
 * ------------------------------------------------------------
 * Edita SOLO este archivo para cambiar precios, horarios,
 * links de delivery, redes sociales, reseñas o textos clave.
 * Busca "TODO" para ver lo que falta reemplazar con datos reales.
 *
 * IDIOMAS: los textos que ve el cliente se escriben con t2("español", "english").
 * Un string simple se muestra igual en ambos idiomas.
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
import { t2 } from "@/lib/i18n";

/* ------------------------------------------------------------
 * 1. MARCA
 * ---------------------------------------------------------- */
export const brand = {
  name: "Donde Jeank",
  fullName: "Donde Jeank Fast Food",
  since: 1994,
  tagline: t2("Nos traemos el barrio a la USA", "We brought the barrio to the USA"),
  badge: "Since 1994 · Original Recipe",
  description: t2(
    "Comida rápida colombiana de barrio, con receta original desde 1994. Hamburguesas, perros, salchipapas, papas locas y nuestras salsas de piña y tártara, ahora en Orlando, FL.",
    "Colombian street-style fast food, original recipe since 1994. Burgers, hot dogs, salchipapas, loaded fries and our house pineapple & tartara sauces, now in Orlando, FL.",
  ),
  /** Logos oficiales (versiones recortadas con fondo transparente en /images/brand) */
  logos: {
    face: "/images/brand/face.png", // rostro (de logo1)
    wordmark: "/images/brand/wordmark.png", // DONDE JEAN'K FAST FOOD (de logo2)
    wordmarkFlag: "/images/brand/wordmark-flag.png", // wordmark + bandera (logo2)
    seal: "/images/brand/seal.png", // sello circular (logo3 / logo4)
    full: "/images/brand/logo-full.png", // rostro + wordmark + bandera (logo1)
    /** Originales tal como los entregó la marca */
    originals: ["/images/logo1.jpeg", "/images/logo2.jpeg", "/images/logo3.jpeg", "/images/logo4.jpeg"],
  },
  timezone: "America/New_York", // Orlando, FL
  url: "https://www.donde-jeank.us",
} as const;

/* ------------------------------------------------------------
 * 2. CONTACTO Y REDES
 * ---------------------------------------------------------- */
const WHATSAPP_NUMBER = "15512211788";

export const contact = {
  phoneDisplay: "551-221-1788",
  phoneHref: "tel:+15512211788",
  whatsappNumber: WHATSAPP_NUMBER,
  whatsappUrl: (message = "¡Hola Donde Jeank! Quiero hacer un pedido 🍔") =>
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
  email: "djeankusa@gmail.com",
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
 * ---------------------------------------------------------- */
export const youtube = {
  channelUrl: socials.youtube.url,
  channelHandle: socials.youtube.handle,
  channelName: "Tatanfue",
  title: t2("El sabor de Bucaramanga", "The taste of Bucaramanga"),
  titleHighlight: t2("en Orlando", "in Orlando"),
  description: t2(
    "Mira cómo se vive Donde Jeank en Orlando: la historia que empezó en Bucaramanga, la tártara y la piña de la receta original, y el salto al food truck. Dale play y visita el canal para ver más.",
    "See what Donde Jeank is like in Orlando: the story that started in Bucaramanga, the original-recipe tartara and pineapple sauces, and the jump to the food truck. Hit play and visit the channel for more.",
  ),
};

export const videos: MediaVideo[] = [
  {
    id: "historia-donde-jeank",
    title: t2("De Bucaramanga a Orlando: la historia de Donde Jeank", "From Bucaramanga to Orlando: the Donde Jeank story"),
    description: t2(
      "Cómo un fast food pionero de Bucaramanga cruzó a Estados Unidos con su receta original, sus salsas de la casa y el sabor de barrio intacto.",
      "How a pioneering fast food spot from Bucaramanga crossed into the US with its original recipe, its house sauces and that barrio flavor intact.",
    ),
    kind: "video", // si resulta ser un Short, cámbialo a "short"
    provider: "youtube",
    youtubeId: "ll5gwX_P0ZY",
    label: t2("Destacado", "Featured"),
  },
  /* Para agregar más: copia el bloque de arriba y cambia id, youtubeId y textos.
   * Shorts: kind: "short". Video propio: provider: "file", src: "/videos/archivo.mp4". */
];

/* ------------------------------------------------------------
 * 3. DELIVERY — pega aquí los links reales de cada tienda
 * ---------------------------------------------------------- */
export const deliveryPlatforms: DeliveryPlatform[] = [
  {
    id: "doordash",
    name: "DoorDash",
    url: "https://www.doordash.com/", // TODO: link directo a la tienda en DoorDash
    tagline: t2("Pide ahora y recíbelo calientico", "Order now and get it piping hot"),
    accent: "#FF3008",
  },
  {
    id: "ubereats",
    name: "Uber Eats",
    url: "https://www.ubereats.com/", // TODO: link directo a la tienda en Uber Eats
    tagline: t2("Del barrio a tu puerta en minutos", "From the barrio to your door in minutes"),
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
    name: t2("Sede Local OBT", "OBT Restaurant"),
    type: "restaurant",
    badge: t2("Restaurante", "Restaurant"),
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
 * 5. TIENDA / CARRITO — reglas de pedido
 * ---------------------------------------------------------- */
export const shop = {
  currency: "USD",
  /** Florida 6% + Orange County 0.5% = 6.5% (comida preparada). Ajusta si cambia. */
  taxRate: 0.065,
  /** Correo que recibe la factura/comanda de cada pedido */
  orderEmail: "djeankusa@gmail.com",
  /** Prefijo del número de orden → DJ-2026-1203-K7Q4M */
  orderPrefix: "DJ",
  delivery: {
    enabled: true,
    /** 0 = el costo se confirma por WhatsApp según la zona */
    fee: 0,
    note: t2(
      "El costo del domicilio se confirma por WhatsApp según tu zona en Orlando.",
      "The delivery fee is confirmed by WhatsApp based on your area in Orlando.",
    ),
  },
  maxQuantityPerLine: 20,
  maxLines: 40,
  /** Cambia la versión si cambias la estructura del carrito (vacía carritos viejos) */
  storageKey: "dj-cart-v3", // v3: menú nuevo (Menu 1126)
  customerStorageKey: "dj-customer-v1",
};

/* ------------------------------------------------------------
 * 6. MENÚ (Menu 1126) — precios en USD
 * FOTOS: cuando la foto exista en /public/images, agrega
 *   image: "/images/menu/hamburguesa-4x4.jpg"
 * Si no hay `image`, se muestra el placeholder sin romper el diseño.
 * ---------------------------------------------------------- */

/** Nota del menú impreso: todos los productos llevan piña y tártara */
export const menuNote = t2(
  "Todos los productos incluyen salsa de piña y tártara. Son nuestras únicas salsas: la receta original.",
  "All menu items include pineapple and tartara sauce. They're our only sauces: the original recipe.",
);

/* Ingredientes que se repiten (para escribir menos y traducir igual) */
const BUN = t2("Pan sellado en mantequilla", "Butter-toasted bun");
const join = (...parts: { es: string; en: string }[]) =>
  t2(parts.map((p) => p.es).join(", ") + ".", parts.map((p) => p.en).join(", ") + ".");
const i = (es: string, en: string) => ({ es, en });
const bun = BUN as { es: string; en: string };
const FIXINGS = i("salsa de piña, tomate, lechuga, cebolla", "pineapple sauce, tomato, lettuce, onion");
const CHIPS = i("papa chips", "potato chips");
const QUAIL = i("huevo de codorniz", "quail egg");
const CHICKEN = i("pollo con tártara", "chicken with tartara sauce");
const cheeseHam = (n = 1) => i(`queso gratinado con jamón${n > 1 ? ` x${n}` : ""}`, `grilled cheese with ham${n > 1 ? ` x${n}` : ""}`);
const HOTDOG_SIZE = t2("Tamaño 32 cm", 'Size 12"');

/** "Tunea tu burger": adiciones que se pueden sumar a cualquier hamburguesa */
const tuneaOptions = [
  { id: "tocineta", name: t2("Tocineta", "Bacon"), price: 3.99 },
  { id: "papa-francesa", name: t2("Papa a la francesa", "French fries"), price: 3.99 },
  { id: "papas-criollas", name: t2("Papas criollas", "Creole fries"), price: 4.99 },
  { id: "queso-fundido", name: t2("Queso fundido", "Melted cheese"), price: 2.99 },
  { id: "salchiqueso", name: t2("Salchiqueso", "Sausage & cheese"), price: 4.99 },
  { id: "baconqueso", name: t2("Baconqueso", "Bacon & cheese"), price: 5.99 },
  { id: "choriqueso", name: t2("Choriqueso", "Chorizo & cheese"), price: 6.99 },
];

const tuneaTuBurger: MenuOptionGroup = {
  id: "tunea",
  name: t2("Tunea tu burger", "Tunea tu burger (add-ons)"),
  type: "multiple",
  max: tuneaOptions.length,
  options: tuneaOptions,
};

export const menu: MenuCategory[] = [
  {
    id: "hamburguesas",
    name: t2("Hamburguesas", "Burgers"),
    description: t2("Pan sellado en mantequilla y todo el sabor del barrio.", "Butter-toasted buns and all the barrio flavor."),
    icon: "beef",
    items: [
      {
        id: "hamburguesa-4x4",
        name: t2("Hamburguesa 4x4", "4x4 Burger"),
        description: join(bun, i("carne x4", "4 beef patties"), cheeseHam(4), CHICKEN, CHIPS, QUAIL, FIXINGS),
        price: 24.99,
        optionGroups: [tuneaTuBurger],
      },
      {
        id: "hamburguesa-triple",
        name: t2("Hamburguesa Triple", "Triple Burger"),
        description: join(bun, i("carne x3", "3 beef patties"), cheeseHam(3), CHICKEN, CHIPS, QUAIL, FIXINGS),
        price: 21.99,
        optionGroups: [tuneaTuBurger],
      },
      {
        id: "hamburguesa-super",
        name: t2("Hamburguesa Super", "Super Burger"),
        description: join(bun, i("carne x2", "2 beef patties"), cheeseHam(2), CHICKEN, CHIPS, QUAIL, FIXINGS),
        price: 16.99,
        optionGroups: [tuneaTuBurger],
      },
      {
        id: "hamburguesa-mixta",
        name: t2("Hamburguesa Mixta", "Mixed Burger"),
        description: join(bun, i("carne", "beef patty"), cheeseHam(), CHICKEN, CHIPS, QUAIL, FIXINGS),
        price: 14.99,
        optionGroups: [tuneaTuBurger],
      },
      {
        id: "hamburguesa-corriente",
        name: t2("Hamburguesa Corriente", "Classic Burger"),
        description: join(bun, i("carne", "beef patty"), cheeseHam(), CHIPS, QUAIL, FIXINGS),
        price: 12.99,
        optionGroups: [tuneaTuBurger],
      },
    ],
  },
  {
    id: "choriburgers",
    name: "Choriburgers",
    description: t2("Hamburguesas con carne de chorizo colombiano.", "Burgers made with Colombian chorizo patties."),
    icon: "flame",
    items: [
      {
        id: "choriburger",
        name: t2("Choriburger", "Classic Choriburger"),
        description: join(bun, i("carne de chorizo", "chorizo patty"), cheeseHam(), CHIPS, QUAIL, FIXINGS),
        price: 13.99,
        optionGroups: [tuneaTuBurger],
      },
      {
        id: "choriburger-mixta",
        name: t2("Choriburger Mixta", "Mixed Choriburger"),
        description: join(bun, i("carne de chorizo", "chorizo patty"), cheeseHam(), CHICKEN, CHIPS, QUAIL, FIXINGS),
        price: 16.99,
        optionGroups: [tuneaTuBurger],
      },
      {
        id: "choriburger-doble",
        name: t2("Choriburger Doble", "Double Choriburger"),
        description: join(bun, i("carne de chorizo x2", "2 chorizo patties"), cheeseHam(2), CHIPS, QUAIL, FIXINGS),
        price: 18.99,
        optionGroups: [tuneaTuBurger],
      },
    ],
  },
  {
    id: "gourmet",
    name: t2("Hamburguesas Gourmet", "Gourmet Burgers"),
    description: t2("Con tocineta caramelizada con miel.", "With honey-glazed bacon."),
    icon: "crown",
    items: [
      {
        id: "honey-bacon",
        name: "Honey Bacon",
        description: join(bun, i("carne", "beef patty"), i("tocineta caramelizada con miel", "honey-glazed bacon"), CHICKEN, cheeseHam(), QUAIL, FIXINGS),
        price: 17.99,
        tags: ["Gourmet"],
        optionGroups: [tuneaTuBurger],
      },
      {
        id: "doble-honey-bacon",
        name: t2("Doble Carne · Honey Bacon", "Double Honey Bacon"),
        description: join(bun, i("carne x2", "2 beef patties"), i("tocineta caramelizada con miel", "honey-glazed bacon"), CHICKEN, cheeseHam(), QUAIL, FIXINGS),
        price: 19.99,
        tags: ["Gourmet"],
        optionGroups: [tuneaTuBurger],
      },
    ],
  },
  {
    id: "desgranados",
    name: t2("Desgranados", "Shredded Bowls"),
    description: t2("Maíz desgranado, queso rallado y lo mejor del barrio en un bowl.", "Corn kernels, grated cheese and the best of the barrio in a bowl."),
    icon: "salad",
    items: [
      {
        id: "desgranado-salchipapa",
        name: t2("Desgranado Pollo Salchipapa", "Chicken Salchipapa Bowl"),
        description: t2(
          "Papa a la francesa, maíz, queso rallado, pollo con tártara, salchicha picada.",
          "French fries, corn kernels, shredded cheese, chicken with tartara sauce, chopped sausage.",
        ),
        price: 15.99,
      },
      {
        id: "desgranado-baconpapa",
        name: t2("Desgranado Pollo Baconpapa", "Chicken Baconpapa Bowl"),
        description: t2(
          "Papa a la francesa, maíz, queso rallado, pollo con tártara, tocineta.",
          "French fries, corn kernels, shredded cheese, chicken with tartara sauce, bacon.",
        ),
        price: 15.99,
      },
      {
        id: "desgranado-tradicional",
        name: t2("Desgranado Tradicional", "Traditional Bowl"),
        description: t2("Maíz desgranado, queso rallado, salsa de piña y tártara.", "Corn kernels, grated cheese, pineapple and tartara sauce."),
        price: 10.99,
      },
      {
        id: "desgranado-choripapa",
        name: t2("Desgranado Pollo Choripapa", "Chicken Choripapa Bowl"),
        description: t2(
          "Papa a la francesa, maíz, queso rallado, pollo con tártara, chorizo picado.",
          "French fries, corn kernels, shredded cheese, chicken with tartara sauce, chopped chorizo.",
        ),
        price: 16.99,
      },
    ],
  },
  {
    id: "salchipapas",
    name: "Salchipapas",
    description: t2("El clásico colombiano: papas, salchicha y nuestras salsas.", "The Colombian classic: fries, sausage and our sauces."),
    icon: "utensils",
    items: [
      {
        id: "salchipapa",
        name: "Salchipapa",
        description: t2(
          "Salchicha, papa a la francesa, queso rallado, salsa de piña y tártara.",
          "Sausage, French fries, grated cheese, pineapple and tartara sauce.",
        ),
        price: 13.99,
      },
      {
        id: "choripapa",
        name: "Choripapa",
        description: t2(
          "Chorizo, papa a la francesa, queso rallado, salsa de piña y tártara.",
          "Chorizo, French fries, grated cheese, pineapple and tartara sauce.",
        ),
        price: 15.99,
      },
      {
        id: "salchi-choripapa",
        name: "Salchi-Choripapa",
        description: t2(
          "Salchicha, chorizo, pollo con tártara, papa a la francesa, queso rallado y salsa de piña.",
          "Sausage, chorizo, chicken with tartara sauce, French fries, grated cheese and pineapple sauce.",
        ),
        price: 20.99,
      },
      {
        id: "choricriollo",
        name: "Choricriollo",
        description: t2(
          "Papa criolla, chorizo colombiano, queso rallado, salsa de piña y tártara.",
          "Creole potatoes, Colombian chorizo, grated cheese, pineapple and tartara sauce.",
        ),
        price: 16.99,
      },
      {
        id: "salchicriollo",
        name: "Salchicriollo",
        description: t2(
          "Papa criolla, salchicha, queso rallado, salsa de piña y tártara.",
          "Creole potatoes, sausage, grated cheese, pineapple and tartara sauce.",
        ),
        price: 14.99,
      },
      {
        id: "salchilokura",
        name: "Salchilokura",
        description: t2(
          "Papa a la francesa, pollo con tártara, queso rallado, salchicha, chorizo, maíz, pulled pork y salsa de piña.",
          "French fries, chicken with tartara sauce, grated cheese, sausage, chorizo, corn, pulled pork and pineapple sauce.",
        ),
        price: 49.99,
        size: t2("Para 4 personas", "For 4 people"),
        tags: ["Para compartir"],
      },
    ],
  },
  {
    id: "perros",
    name: t2("Perros", "Hot Dogs"),
    description: t2("Perros de 32 cm, bien servidos como en Colombia.", '12" hot dogs, loaded the Colombian way.'),
    icon: "sandwich",
    items: [
      {
        id: "super-perro-mixto",
        name: t2("Super Perro Mixto", "Super Mixed Hot Dog"),
        description: join(i("Salchicha x2", "2 sausages"), CHIPS, CHICKEN, i("salsa de piña", "pineapple sauce"), cheeseHam(), QUAIL),
        price: 16.99,
        size: HOTDOG_SIZE,
      },
      {
        id: "super-perro-corriente",
        name: t2("Super Perro Corriente", "Super Regular Hot Dog"),
        description: join(i("Salchicha x2", "2 sausages"), CHIPS, i("salsa de piña", "pineapple sauce"), cheeseHam(), QUAIL),
        price: 14.99,
        size: HOTDOG_SIZE,
      },
      {
        id: "chori-perro-mixto",
        name: t2("Chori-Perro Mixto", "Mixed Chorizo Hot Dog"),
        description: join(i("Chorizo colombiano x2", "2 Colombian chorizos"), CHIPS, CHICKEN, i("salsa de piña", "pineapple sauce"), cheeseHam(), QUAIL),
        price: 17.99,
        size: HOTDOG_SIZE,
      },
      {
        id: "chori-perro-corriente",
        name: t2("Chori-Perro Corriente", "Regular Chorizo Hot Dog"),
        description: join(i("Chorizo colombiano x2", "2 Colombian chorizos"), CHIPS, i("salsa de piña", "pineapple sauce"), cheeseHam(), QUAIL),
        price: 14.99,
        size: HOTDOG_SIZE,
      },
      {
        id: "super-perra",
        name: t2("Super Perra", "Super “Perra”"),
        description: t2(
          "Salchicha picada, tocineta picada, papa chips, queso fundido, huevo de codorniz.",
          "Chopped sausage, chopped bacon, potato chips, melted cheese, quail egg.",
        ),
        price: 20.99,
        size: HOTDOG_SIZE,
      },
      {
        id: "porkdog",
        name: "Porkdog",
        description: t2(
          "Doble salchicha, pulled pork, queso mozzarella fundido, tocineta, huevo de codorniz, salsa tártara y de piña.",
          "2 sausages, pulled pork, melted mozzarella cheese, bacon, quail egg, tartara and pineapple sauce.",
        ),
        price: 19.99,
        size: HOTDOG_SIZE,
      },
    ],
  },
  {
    id: "papas-locas",
    name: t2("Papas Locas", "Loaded Fries"),
    description: t2("Papas cargadas hasta el tope.", "Fries loaded to the top."),
    icon: "sparkles",
    items: [
      {
        id: "papas-locas-mini",
        name: t2("Papas Locas Mini", "Mini Loaded Fries"),
        description: t2(
          "Papa a la francesa, pollo con tártara, tocineta, jamón y queso.",
          "French fries, chicken with tartara sauce, bacon, ham and cheese.",
        ),
        price: 13.99,
      },
      {
        id: "super-papas-locas",
        name: t2("Super Papas Locas", "Super Loaded Fries"),
        description: t2(
          "Papa a la francesa, pollo con tártara, croquetas de carne en trozos, tocineta, jamón, queso, salchicha.",
          "French fries, chicken with tartara sauce, chopped beef croquettes, bacon, ham, cheese, sausage.",
        ),
        price: 24.99,
      },
      {
        id: "papas-locas-criollas",
        name: t2("Papas Locas Criollas", "Creole Loaded Fries"),
        description: t2(
          "Papa a la francesa, papa criolla, pollo con tártara, chorizo, maíz, croquetas de carne en trozos, jamón y queso.",
          "French fries, creole potatoes, chicken with tartara sauce, chorizo, corn kernels, chopped beef croquettes, ham and cheese.",
        ),
        price: 26.99,
      },
    ],
  },
  {
    id: "tunea",
    name: t2("Tunea tu Burger", "Tunea tu Burger · Add-ons"),
    description: t2(
      "Súmalas a tu hamburguesa desde el botón “Tunea tu burger”, o pídelas aparte.",
      "Add them to your burger with the “Tunea tu burger” button, or order them on the side.",
    ),
    icon: "plus",
    items: tuneaOptions.map((o) => ({
      id: `extra-${o.id}`,
      name: o.name,
      description: t2("Adición para tu pedido.", "Add-on for your order."),
      price: o.price,
    })),
  },
];

/* ------------------------------------------------------------
 * 6b. TIENDA DE SALSAS — solo PIÑA y TÁRTARA, con envío a todo EE. UU.
 * También se pueden pedir para Pickup o Delivery.
 * Presentación ÚNICA: frasco de 12 oz a $11.99.
 * Es un grupo con una sola opción (se elige sola) para que "Frasco 12 oz"
 * aparezca en el carrito, el WhatsApp y la factura.
 * weightOz = peso de ENVÍO (frasco + vidrio + protección), no el contenido.
 * ---------------------------------------------------------- */
export const SAUCE_PRICE = 11.99;

const frasco12oz: MenuOptionGroup = {
  id: "size",
  name: t2("Presentación", "Size"),
  type: "single",
  required: true,
  options: [{ id: "12oz", name: t2("Frasco 12 oz", "12 oz jar"), price: 0, weightOz: 22 }],
};

export const sauceShop = {
  title: t2("Más de 32 años de", "Over 32 years of"),
  titleHighlight: t2("receta original", "original recipe"),
  subtitle: t2(
    "Solo dos salsas, las de siempre: la tártara y la de piña que nos hicieron famosos, ahora en frasco para tu casa.",
    "Just two sauces, the same as always: the tartara and pineapple sauces that made us famous, now in jars for your home.",
  ),
  story: [
    t2(
      "Desde 1994, en el carrito de Bucaramanga, la gente no volvía solo por el perro: volvía por las salsas. La tártara cremosa y la de piña dulce y espesa se hacían cada mañana con la misma receta, y nadie más sabía prepararlas igual.",
      "Since 1994, at the cart in Bucaramanga, people didn't come back just for the hot dog: they came back for the sauces. The creamy tartara and the sweet, thick pineapple sauce were made every morning with the same recipe, and nobody else could make them the same way.",
    ),
    t2(
      "Más de 32 años después, la receta no ha cambiado ni un gramo. Las seguimos preparando en Orlando en pequeños lotes, como en el barrio.",
      "More than 32 years later, the recipe hasn't changed a bit. We still make them in Orlando in small batches, just like in the barrio.",
    ),
    t2(
      "Ahora puedes llevarlas a tu casa o pedirlas con envío a cualquier parte de Estados Unidos, para que el sabor Jeank llegue a tu mesa donde estés.",
      "Now you can take them home or have them shipped anywhere in the United States, so the Jeank flavor reaches your table wherever you are.",
    ),
  ],
  highlights: [
    { value: "1994", label: t2("Receta original", "Original recipe") },
    { value: "32+", label: t2("Años de sabor", "Years of flavor") },
    { value: "50", label: t2("Estados con envío", "States we ship to") },
  ],
  /** TODO: foto real de los frascos, ej. "/images/salsas/frascos.jpg" */
  storyImage: undefined as string | undefined,
  products: [
    {
      id: "frasco-tartara",
      name: t2("Salsa Tártara", "Tartara Sauce"),
      description: t2(
        "Cremosa y suave. La que le da el sabor Jeank a todo.",
        "Creamy and smooth. The one that gives everything the Jeank flavor.",
      ),
      price: SAUCE_PRICE,
      tags: ["Original Recipe"],
      optionGroups: [frasco12oz],
      shippable: true,
      requiresCold: true,
      shopEnabled: true,
    },
    {
      id: "frasco-pina",
      name: t2("Salsa de Piña", "Pineapple Sauce"),
      description: t2(
        "Dulce, espesa y tropical. El secreto mejor guardado del perro colombiano.",
        "Sweet, thick and tropical. The best-kept secret of the Colombian hot dog.",
      ),
      price: SAUCE_PRICE,
      tags: ["Original Recipe"],
      optionGroups: [frasco12oz],
      shippable: true,
      // Si la receta necesita refrigeración, cambia a true para cobrar empaque frío
      requiresCold: false,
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
  dispatchNote: t2(
    "Despachamos de lunes a miércoles desde Orlando, FL. La tártara viaja en caja térmica con gel refrigerante.",
    "We ship Monday to Wednesday from Orlando, FL. Tartara sauce travels in an insulated box with ice packs.",
  ),
  paymentNote: t2(
    "Te enviamos el link de pago por WhatsApp y despachamos cuando se confirme el pago.",
    "We'll send you a payment link by WhatsApp and ship once the payment is confirmed.",
  ),
  zones: [
    { zone: 1, label: "Florida", base: 7.99, perLb: 1.0, eta: [1, 2] as [number, number], states: ["FL"] },
    { zone: 2, label: t2("Sureste cercano", "Near Southeast"), base: 8.99, perLb: 1.25, eta: [2, 3] as [number, number], states: ["GA", "AL", "SC"] },
    { zone: 3, label: t2("Sureste", "Southeast"), base: 9.99, perLb: 1.5, eta: [2, 4] as [number, number], states: ["NC", "TN", "MS", "LA", "KY", "VA", "WV", "AR"] },
    {
      zone: 4, label: t2("Centro y Noreste", "Central & Northeast"), base: 11.99, perLb: 1.75, eta: [3, 5] as [number, number],
      states: ["TX", "OK", "MO", "IL", "IN", "OH", "PA", "MD", "DE", "DC", "NJ", "NY", "CT", "RI", "MA", "VT", "NH", "ME", "MI", "WI", "IA", "KS", "NE", "MN"],
    },
    {
      zone: 5, label: t2("Oeste", "West"), base: 13.99, perLb: 2.25, eta: [4, 6] as [number, number],
      states: ["ND", "SD", "CO", "NM", "WY", "MT", "ID", "UT", "AZ", "NV", "CA", "OR", "WA"],
    },
    { zone: 6, label: t2("Alaska y Hawái", "Alaska & Hawaii"), base: 29.99, perLb: 4.0, eta: [5, 8] as [number, number], states: ["AK", "HI"] },
  ],
};

/* ------------------------------------------------------------
 * 7. RESEÑAS REALES DE GOOGLE
 * Se muestran tal como las escribió cada cliente (sin traducir ni corregir).
 * `lang` = idioma de la reseña · `timeAgo` = antigüedad que mostraba Google
 * al copiarlas (7 dic 2026): actualízala si vuelves a copiar reseñas.
 * ---------------------------------------------------------- */
export const reviews: Review[] = [
  {
    id: "jesus-uribe",
    author: "Jesus Uribe",
    rating: 5,
    timeAgo: t2("Hace 2 meses", "2 months ago"),
    lang: "en",
    text: "Honestly, the service was 10/10 and the taste was 10/10. Salchipapas are probably my favorite food in the world, and I’ve tried them in many different places across the U.S. and Colombia. I can honestly say the salchipapas from this restaurant are easily in my top 3 of the best I’ve ever had in my life. Everything was perfect. The sauce tastes homemade, it’s incredibly flavorful, and it’s not greasy at all. There was no weird aftertaste or anything overpowering — just really fresh, balanced, delicious flavors. You can tell they actually care about the quality of the food. This is the kind of place where you finish your meal already thinking about when you’re coming back. Absolutely recommend it! 🔥 👏",
    source: "Google",
  },
  {
    id: "citlally-rubio",
    author: "Citlally Rubio",
    rating: 5,
    timeAgo: t2("Hace 3 meses", "3 months ago"),
    lang: "es",
    text: "Este fin de semana vinimos an Orlando desde Houston, y lo primero que hicimos fue parar en este lugar colombiano. ¡Y qué buena decisión! La comida estuvo deliciosa, especialmente la salsa, ¡tenía muchísimo sabor! Las porciones son buenas y definitivamente sientes que recibes lo que pagas; la comida vale totalmente la pena por el precio. El servicio también fue excelente. Damian nos atendió y fue muy amable y atento durante nuestra visita. Sin duda fue una excelente primera parada en Orlando. ¡Todo estuvo riquísimo y definitivamente volveremos! Súper recomendado. co 👏",
    source: "Google",
  },
  {
    id: "david-carvajal",
    author: "David Carvajal",
    rating: 5,
    timeAgo: t2("Hace 3 días", "3 days ago"),
    lang: "en",
    text: "Great potatoe-sousage. We ate the biggest available and it was deliciuos!!!",
    source: "Google",
  },
  {
    id: "cristian-mosquera",
    author: "Cristian Mosquera",
    rating: 5,
    timeAgo: t2("Hace 6 días", "6 days ago"),
    lang: "es",
    text: "La comida es excelente, si usted es de bukara y quiere comer algo bien poporro aqui es ademas de que le sirvan a uno como pa que le quede pal desayuno",
    source: "Google",
  },
  {
    id: "francis-armas",
    author: "Francis Armas",
    rating: 5,
    timeAgo: t2("Hace 2 semanas", "2 weeks ago"),
    lang: "es",
    text: "Servicio de calidad , la comida de primera y abundante y de los precios no me puedo quejar accesible y abundante comida .... Regresaremos sin dudarlo",
    source: "Google",
  },
  {
    id: "fernando-rios",
    author: "Fernando Rios",
    rating: 5,
    timeAgo: t2("Hace 2 semanas", "2 weeks ago"),
    lang: "es",
    text: "Riquísimo!!! Si algo amo de la comida y las promociones es que se sirva lo que se promociona y así es aquí! Sabor de principio a fin!!!",
    source: "Google",
  },
];

export const googleReviews = {
  /** TODO: link "Escribir reseña" de Google Business Profile (g.page/r/XXXX/review) */
  writeReviewUrl: "https://www.google.com/maps/search/?api=1&query=Donde+Jeank+Fast+Food+Orlando",
  rating: 4.9, // TODO: rating real
  totalReviews: 0, // TODO: total real (0 lo oculta)
};

/* ------------------------------------------------------------
 * 7b. CLUB JEANK — plan de fidelización (Clubify)
 * ---------------------------------------------------------- */
export const loyaltyProgram = {
  name: "Club Jeank",
  provider: "Clubify",
  /** Enlace oficial de inscripción / acceso */
  url: "https://soyclubify.com/c/d2d89f54-1065-447c-911e-ecd291cf49af",
  cta: t2("Inscríbete o entra al Club", "Join or sign in to the Club"),
  ctaShort: t2("Inscríbete", "Join"),
  stamps: 10, // solo para el dibujo de la tarjeta; ajústalo a tu programa
  perks: [
    {
      icon: "stamp",
      title: t2("Suma sellos desde tu primera visita", "Collect stamps from your first visit"),
      text: t2("Cada compra te acerca a tu premio. Tu tarjeta vive en tu celular.", "Every purchase gets you closer to your reward. Your card lives on your phone."),
    },
    {
      icon: "cake",
      title: t2("Regalo de cumpleaños", "Birthday gift"),
      text: t2("Déjanos tu fecha y te enviamos un regalo el día de tu cumple.", "Tell us your birthday and we'll send you a gift on your special day."),
    },
    {
      icon: "bell",
      title: t2("Promos para miembros", "Member-only deals"),
      text: t2("Entérate primero de novedades, salsas y descuentos.", "Be the first to hear about new items, sauces and discounts."),
    },
  ] as const,
};

/* ------------------------------------------------------------
 * 8. NAVEGACIÓN
 * ---------------------------------------------------------- */
export const navLinks = [
  { label: "Delivery", href: "#delivery" },
  { label: t2("Menú", "Menu"), href: "#menu" },
  { label: t2("Salsas", "Sauces"), href: "#salsas" },
  { label: t2("Ubicaciones", "Locations"), href: "#ubicaciones" },
  { label: t2("Historia", "Our Story"), href: "#historia" },
  { label: "Videos", href: "#videos" },
  { label: "Club Jeank", href: "#club" },
];

/* ------------------------------------------------------------
 * 9. HISTORIA
 * ---------------------------------------------------------- */
export const story = {
  title: t2("Del barrio", "From the barrio"),
  titleHighlight: t2("a Orlando", "to Orlando"),
  paragraphs: [
    t2(
      "Todo empezó en 1994, en una esquina de barrio en Colombia, con una plancha, un carrito y una receta que no se negociaba. Los vecinos hacían fila por un perro bien servido y por unas salsas que nadie más sabía hacer.",
      "It all started in 1994, on a neighborhood corner in Colombia, with a griddle, a cart and a recipe that was never up for negotiation. Neighbors lined up for a loaded hot dog and for sauces nobody else knew how to make.",
    ),
    t2(
      "Treinta años después, la receta sigue siendo la misma. La trajimos en la maleta a Orlando, FL, para que cada colombiano y cada latino en la USA sienta ese sabor de casa, y para que todos los demás descubran por qué hacíamos fila.",
      "Thirty years later, the recipe is still the same. We packed it in our suitcase and brought it to Orlando, FL, so every Colombian and every Latino in the USA can taste home again, and so everyone else can find out why we used to line up.",
    ),
    t2(
      "Hoy nos encuentras en nuestro local de Orange Blossom Trail y en el food truck de Goldenrod. Misma sazón, mismas salsas de la casa, mismo corazón de barrio.",
      "Today you'll find us at our Orange Blossom Trail restaurant and at the Goldenrod food truck. Same seasoning, same house sauces, same barrio heart.",
    ),
  ],
  stats: [
    { value: "1994", label: t2("Receta original", "Original recipe") },
    { value: "2", label: t2("Sedes en Orlando", "Orlando locations") },
    { value: "100%", label: t2("Sabor de barrio", "Barrio flavor") },
  ],
  /** TODO: fotos reales en /public/images */
  images: {
    main: undefined as string | undefined, // "/images/equipo.jpg"
    secondary: undefined as string | undefined, // "/images/food-truck-noche.jpg"
  },
};

