import type { Lang, Text } from "@/lib/i18n";

export type { Lang, Text } from "@/lib/i18n";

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
  name: Text;
  type: "restaurant" | "food-truck";
  badge: Text;
  address: {
    street: string;
    city: string;
    state: string;
    zip: string;
  };
  phone: string;
  whatsapp: string; // número en formato internacional sin "+" (ej. 19085902303)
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
  | "Combo"
  | "Gourmet";

/** Una opción seleccionable (adición, salsa extra, tamaño, bebida del combo…) */
export interface MenuOption {
  id: string;
  name: Text;
  /** Precio adicional en USD (0 = incluido) */
  price: number;
  /** Peso de envío en onzas (envase + empaque). Solo productos con `shippable`. */
  weightOz?: number;
}

/**
 * Grupo de opciones de un producto.
 * - type "single": el cliente elige una (ej. tamaño, bebida del combo)
 * - type "multiple": puede elegir varias (ej. adiciones, salsas extra)
 */
export interface MenuOptionGroup {
  id: string;
  name: Text;
  type: "single" | "multiple";
  /** Obligatorio elegir al menos una (solo aplica a "single") */
  required?: boolean;
  /** Máximo de opciones (solo "multiple") */
  max?: number;
  options: MenuOption[];
}

export interface MenuItem {
  id: string;
  name: Text;
  description: Text;
  price: number; // USD (precio base)
  tags?: MenuTag[];
  /** Ruta de la foto en /public/images. Si no existe, se muestra el placeholder. */
  image?: string;
  /** Adiciones / salsas extra / tamaños */
  optionGroups?: MenuOptionGroup[];
  /** false = se muestra en el menú pero no se puede agregar (agotado) */
  available?: boolean;
  /** true = se puede enviar por paquetería a todo EE. UU. (salsas de la casa) */
  shippable?: boolean;
  /** Peso de envío base en onzas (se suma al `weightOz` de la opción elegida) */
  weightOz?: number;
  /** true = no se le cobra impuesto de ventas (decídelo con tu contador) */
  taxExempt?: boolean;
  /** ---- E-commerce ---- */
  /** true si el producto también se venderá en la tienda online de salsas */
  shopEnabled?: boolean;
  /** ID de precio en Stripe (price_xxx). Para Stripe Checkout (fase siguiente). */
  stripePriceId?: string;
  /** Presentación / tamaño (ej. "Tamaño 32 cm" / "Size 12\"") */
  size?: Text;
}

export interface MenuCategory {
  id: string;
  name: Text;
  description?: Text;
  icon: "sandwich" | "flame" | "droplets" | "cup-soda" | "utensils" | "beef" | "package" | "crown" | "salad" | "sparkles" | "plus";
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
  /** Costo de envío nacional (0 si no aplica o si es gratis) */
  shippingFee: number;
  total: number;
  itemCount: number;
}

/** pickup = recoger en sede · delivery = domicilio local · shipping = envío nacional por paquetería */
export type OrderMode = "pickup" | "delivery" | "shipping";

export interface CustomerInfo {
  name: string;
  phone: string;
  email: string;
  /** Dirección (delivery local o envío nacional) — línea 1: calle y número */
  address: string;
  /**
   * OPCIONAL — Apto / Casa / Suite / Unidad (línea 2 de la dirección).
   * Mismo concepto que "Apt / Unit / Suite / etc. (optional)" de Pirate Ship.
   * Si viene vacío, el pedido avanza igual.
   */
  apt?: string;
  /** Solo envío nacional */
  city: string;
  /** Código de 2 letras (FL, NY, CA…) — solo envío nacional */
  state: string;
  /** ZIP de 5 dígitos (o ZIP+4) — solo envío nacional */
  zip: string;
  notes: string;
}

/** Cotización de envío nacional (la calcula el servidor). */
export interface ShippingQuote {
  /** Costo final del envío en USD (0 = gratis) */
  fee: number;
  /** Tarifa antes de descuentos */
  baseFee: number;
  freeShippingApplied: boolean;
  zone: number;
  zoneLabel: Text;
  weightLb: number;
  etaDays: [number, number];
  state: string;
  zip: string;
  /** Huella del carrito + destino: si cambia, hay que recotizar */
  key: string;
}

export interface ShippingQuoteResponse {
  ok: boolean;
  quote?: ShippingQuote;
  error?: string;
}

/** Lo que el navegador envía a /api/orders (el servidor recalcula precios). */
export interface OrderRequest {
  mode: OrderMode;
  locationId: string;
  customer: CustomerInfo;
  lines: CartLine[];
  /** Campo trampa anti-bots: debe llegar vacío */
  website?: string;
  /** Idioma del cliente (para los mensajes de error) */
  lang?: Lang;
}

export interface OrderResponse {
  ok: boolean;
  orderNumber?: string;
  createdAt?: string;
  emailSent?: boolean;
  /** Totales recalculados por el servidor */
  totals?: CartTotals;
  /** Cotización de envío calculada por el servidor (solo envío nacional) */
  shipping?: ShippingQuote;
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
  /** Solo en envío nacional */
  shipping?: ShippingQuote;
  /** Pago en línea confirmado por Stripe */
  payment?: OrderPayment;
}

/** Pago con tarjeta confirmado por Stripe Checkout */
export interface OrderPayment {
  provider: "stripe";
  status: "paid";
  /** Monto cobrado en USD (lo que Stripe confirmó) */
  amount: number;
  sessionId: string;
}

/** Respuesta de POST /api/checkout */
export interface CheckoutResponse {
  ok: boolean;
  /** URL de Stripe Checkout a la que se redirige al cliente */
  url?: string;
  orderNumber?: string;
  error?: string;
}

/** Respuesta de GET /api/checkout/confirm */
export interface CheckoutConfirmResponse {
  ok: boolean;
  status?: "paid" | "unpaid" | "expired";
  summary?: OrderSummary;
  emailSent?: boolean;
  error?: string;
}

export interface DeliveryPlatform {
  id: string;
  name: string;
  url: string;
  tagline: Text;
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
  title: Text;
  description: Text;
  kind: "video" | "short";
  provider: "youtube" | "file";
  /** ID de YouTube (lo que va después de watch?v= o /shorts/) */
  youtubeId?: string;
  /** Ruta del archivo propio, ej. "/videos/reportaje.mp4" */
  src?: string;
  /** Imagen de portada para videos propios, ej. "/images/reportaje-poster.jpg" */
  poster?: string;
  /** Etiqueta corta sobre el video, ej. "Reportaje", "Short" */
  label?: Text;
}

export interface Review {
  id: string;
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  source: "Google" | "Instagram" | "TikTok" | "Yelp";
  /** Antigüedad tal como la muestra Google (ej. t2("Hace 2 meses", "2 months ago")) */
  timeAgo?: Text;
  /** Idioma en que el cliente escribió la reseña (se muestra sin traducir) */
  lang?: Lang;
  /** true mientras sea texto de ejemplo; mostrar etiqueta "Ejemplo" */
  isPlaceholder?: boolean;
}
