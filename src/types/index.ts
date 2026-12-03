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

export type MenuTag = "Popular" | "Original Recipe" | "Picante" | "Nuevo" | "Vegetariano";

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number; // USD
  tags?: MenuTag[];
  image?: string;
  /** ---- Fase 2 (e-commerce) ---- */
  /** true si el producto se venderá en la tienda online */
  shopEnabled?: boolean;
  /** ID de precio en Stripe (price_xxx). Se llena en Fase 2. */
  stripePriceId?: string;
  /** Presentación para venta (ej. "Frasco 12 oz") */
  size?: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  description?: string;
  icon: "sandwich" | "flame" | "droplets" | "cup-soda" | "utensils";
  items: MenuItem[];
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
