import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Inter, Permanent_Marker } from "next/font/google";
import { brand, locations, socials } from "@/data/restaurant";
import { phoneForLocation } from "@/data/phones";
import { tx } from "@/lib/i18n";
import { LanguageProvider } from "@/i18n/LanguageContext";
import { CartProvider } from "@/context/CartContext";
import CartDrawer from "@/components/cart/CartDrawer";
import CartToast from "@/components/cart/CartToast";
import "./globals.css";

const display = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

/** Brush / marcador "Fast Food": solo para acentos en títulos (clase .title-accent) */
const brush = Permanent_Marker({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-brush",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(brand.url),
  title: `${brand.fullName} | Comida rápida colombiana en Orlando, FL`,
  description: tx(brand.description, "es"),
  keywords: [
    "comida colombiana Orlando",
    "perros calientes colombianos",
    "salchipapa Orlando",
    "food truck Orlando",
    "Donde Jeank",
  ],
  openGraph: {
    title: brand.fullName,
    description: `${tx(brand.tagline, "es")} · ${brand.badge}`,
    type: "website",
    locale: "es_US",
    alternateLocale: ["en_US"],
    images: [{ url: "/images/brand/logo-full.png", width: 900, height: 993, alt: brand.fullName }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
};

/** Datos estructurados para Google (SEO local) */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": locations.map((l) => ({
    "@type": "Restaurant",
    name: `${brand.fullName} — ${tx(l.name, "es")}`,
    servesCuisine: ["Colombian", "Fast Food"],
    telephone: phoneForLocation(l.id, l.phone).href.replace("tel:", ""),
    address: {
      "@type": "PostalAddress",
      streetAddress: l.address.street,
      addressLocality: l.address.city,
      addressRegion: l.address.state,
      postalCode: l.address.zip,
      addressCountry: "US",
    },
    sameAs: [socials.instagram.url, socials.tiktok.url],
  })),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${display.variable} ${sans.variable} ${brush.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <LanguageProvider>
          <CartProvider>
            {children}
            <CartDrawer />
            <CartToast />
          </CartProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
