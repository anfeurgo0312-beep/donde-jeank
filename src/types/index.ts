/* ============================================================
 * Tipos globales — Donde Jeank Fast Food
 * Diseñados para escalar a Fase 2 (e-commerce de salsas + Stripe)
 * ============================================================ */

/** 0 = Domingo, 1 = Lunes … 6 = Sábado (igual que Date.getDay()) */
export type DayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Horario de un día en formato 24h "HH:MM". Si close < open, cruza la medianoche. */
export interface DayHours {
  open: string;
  close: string;
}

/** Semana completa indexada por DayIndex. `null` = cerrado ese día. */
export type WeeklyHours = [
  DayHours | null, // Domingo
  DayHours | null, // Lunes
  DayHours | null, // Martes
  DayHours | null, // Miércoles
  DayHours | null, // Jueves
  DayHours | null, // Viernes
  DayHours | null, // Sábado
];

export interface Location {
  id: string;
  name: string;
  type: "restaurant" | "food-truck";
  badge: string;
  address: {
    street: string;
    city: string;
    state: string;
    zip: string;
  };
  phone: string;
  whatsapp: string; // número en formato internacional sin "+" (ej. 15512211788)
  hours: WeeklyHours;
  image?: string; // ruta en /public/images
}

export type MenuTag =
  | "Popular"
  | "Original Recipe"
  | "Picante"
  | "Nuevo"
  | "Vegetariano"
  | "Para compartir"
  | "Combo";

/** Una opción seleccionable (adición, salsa extra, tamaño, bebida del combo…) */
export interface MenuOption {
  id: string;
  name: string;
  /** Precio adicional en USD (0 = incluido) */
  price: number;
}

/**
 * Grupo de opciones de un producto.
 * - type "single": el cliente elige una (ej. tamaño, bebida del combo)
 * - type "multiple": puede elegir varias (ej. adiciones, salsas extra)
 */
export interface MenuOptionGroup {
  id: string;
  name: string;
  type: "single" | "multiple";
  /** Obligatorio elegir al menos una (solo aplica a "single") */
  required?: boolean;
  /** Máximo de opciones (solo "multiple") */
  max?: number;
  options: MenuOption[];
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number; // USD (precio base)
  tags?: MenuTag[];
  /** Ruta de la foto en /public/images. Si no existe, se muestra el placeholder. */
  image?: string;
  /** Adiciones / salsas extra / tamaños */
  optionGroups?: MenuOptionGroup[];
  /** false = se muestra en el menú pero no se puede agregar (agotado) */
  available?: boolean;
  /** ---- E-commerce ---- */
  /** true si el producto también se venderá en la tienda online de salsas */
  shopEnabled?: boolean;
  /** ID de precio en Stripe (price_xxx). Para Stripe Checkout (fase siguiente). */
  stripePriceId?: string;
  /** Presentación para venta (ej. "Frasco 12 oz") */
  size?: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  description?: string;
  icon: "sandwich" | "flame" | "droplets" | "cup-soda" | "utensils" | "beef" | "package";
  items: MenuItem[];
}

/* ============================================================
 * Carrito y pedidos
 * ============================================================ */

/** Línea del carrito (lo que se guarda en localStorage). */
export interface CartLine {
  /** Clave única: producto + opciones + nota */
  key: string;
  itemId: string;
  /** IDs de opciones elegidas con formato "grupoId:opcionId" */
  optionIds: string[];
  quantity: number;
  notes: string;
}

/** Línea con precios y nombres resueltos desde el catálogo. */
export interface PricedLine extends CartLine {
  name: string;
  unitPrice: number;
  lineTotal: number;
  optionLabels: string[];
  image?: string;
}

export interface CartTotals {
  subtotal: number;
  tax: number;
  taxRate: number;
  deliveryFee: number;
  total: number;
  itemCount: number;
}

export type OrderMode = "pickup" | "delivery";

export interface CustomerInfo {
  name: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
}

/** Lo que el navegador envía a /api/orders (el servidor recalcula precios). */
export interface OrderRequest {
  mode: OrderMode;
  locationId: string;
  customer: CustomerInfo;
  lines: CartLine[];
  /** Campo trampa anti-bots: debe llegar vacío */
  website?: string;
}

export interface OrderResponse {
  ok: boolean;
  orderNumber?: string;
  createdAt?: string;
  emailSent?: boolean;
  /** Totales recalculados por el servidor */
  totals?: CartTotals;
  error?: string;
}

/** Pedido ya resuelto: lo usan el correo-factura y el mensaje de WhatsApp. */
export interface OrderSummary {
  orderNumber: string;
  /** Fecha ISO */
  createdAt: string;
  mode: OrderMode;
  location?: Location;
  customer: CustomerInfo;
  lines: PricedLine[];
  totals: CartTotals;
}

export interface DeliveryPlatform {
  id: string;
  name: string;
  url: string;
  tagline: string;
  /** Color oficial de la marca, usado como acento */
  accent: string;
}

/**
 * Video de la sección "Videos".
 * - kind "video" → horizontal 16:9 · kind "short" → vertical 9:16
 * - provider "youtube" → usa `youtubeId`
 * - provider "file" → video propio en /public/videos (usa `src` y `poster`)
 */
export interface MediaVideo {
  id: string;
  title: string;
  description: string;
  kind: "video" | "short";
  provider: "youtube" | "file";
  /** ID de YouTube (lo que va después de watch?v= o /shorts/) */
  youtubeId?: string;
  /** Ruta del archivo propio, ej. "/videos/reportaje.mp4" */
  src?: string;
  /** Imagen de portada para videos propios, ej. "/images/reportaje-poster.jpg" */
  poster?: string;
  /** Etiqueta corta sobre el video, ej. "Reportaje", "Short" */
  label?: string;
}

export interface Review {
  id: string;
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  source: "Google" | "Instagram" | "TikTok" | "Yelp";
  /** true mientras sea texto de ejemplo; mostrar etiqueta "Ejemplo" */
  isPlaceholder?: boolean;
}
