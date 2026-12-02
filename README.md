# Donde Jeank Fast Food — Sitio web (Fase 1)

> Since 1994 · Original Recipe · *Nos traemos el barrio a la USA*

Next.js 15 (App Router) · Tailwind CSS 3 · Lucide React · TypeScript

## Arrancar

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # build de producción
```

Despliegue recomendado: **Vercel** (cero configuración).

## Estructura

```
donde-jeank/
├── public/images/                 ← fotos reales de la marca (ver lista abajo)
├── src/
│   ├── app/
│   │   ├── layout.tsx             ← fuentes, SEO, JSON-LD de las sedes
│   │   ├── page.tsx               ← ensambla todas las secciones
│   │   ├── globals.css
│   │   └── api/loyalty/route.ts   ← endpoint del Club Jeank (conectar a CRM)
│   ├── components/
│   │   ├── layout/   Navbar.tsx · Footer.tsx
│   │   ├── sections/ Hero · DeliveryLinks · MenuSection · Locations ·
│   │   │             LocationCard · OpenStatusBadge · HoursTable ·
│   │   │             Story · Reviews · LoyaltyClub · LoyaltyForm
│   │   ├── ui/       Button · Logo · SectionHeading · ImagePlaceholder · FloatingWhatsApp
│   │   └── icons/    SocialIcons (Instagram, TikTok, WhatsApp)
│   ├── data/restaurant.ts         ← ⚙️ TODOS los datos editables
│   ├── lib/      hours.ts (abierto/cerrado) · utils.ts
│   └── types/index.ts
└── tailwind.config.ts             ← paleta de marca (brand.*)
```

## Qué editar (busca `TODO` en el código)

Todo vive en **`src/data/restaurant.ts`**:

| Qué | Dónde |
|---|---|
| Links de DoorDash / Uber Eats | `deliveryPlatforms[].url` |
| Precios, platos, etiquetas | `menu` |
| Horarios | `obtHours`, `goldenrodHours` (24h; si cierra después de medianoche pon `"01:00"`) |
| Reseñas reales | `reviews` → pon `isPlaceholder: false` |
| Link "Escribir reseña" de Google | `googleReviews.writeReviewUrl` |
| Logo | `brand.logo = "/images/logo.png"` |
| Dominio | `brand.url` |

## Fotos a colocar en `public/images/`

- `logo.png` — logo (fondo transparente)
- `hero.jpg` — producto estrella (4:5, mín. 1200px) → descomentar `src` en `Hero.tsx`
- `sede-obt.jpg`, `food-truck.jpg` → `locations[].image`
- `equipo.jpg`, `food-truck-noche.jpg` → `story.images`
- `og.jpg` — 1200×630 para compartir en redes → `layout.tsx`

Mientras falte una foto, `ImagePlaceholder` muestra un recuadro de marca con el nombre de la foto que va ahí.

## Estado abierto/cerrado

`src/lib/hours.ts` calcula el estado con la hora de **Orlando (America/New_York)**, sin importar dónde esté el visitante. Soporta turnos que cruzan la medianoche (viernes y sábado hasta la 1 A.M. en OBT), avisa "Cierra pronto" 45 min antes y muestra cuándo vuelve a abrir. Se actualiza cada minuto.

## Club Jeank

El formulario valida en cliente y servidor y hace `POST /api/loyalty`. Hoy solo registra en el log del servidor: conecta ahí Mailchimp, Klaviyo, Supabase o Google Sheets.

## Preparado para Fase 2 (tienda de salsas + Stripe)

- `MenuItem` ya incluye `shopEnabled`, `stripePriceId` y `size`. Las 4 salsas están marcadas `shopEnabled: true`.
- Ruta sugerida: `src/app/tienda/page.tsx` filtrando `menu.flatMap(c => c.items).filter(i => i.shopEnabled)`.
- Checkout: `src/app/api/checkout/route.ts` con `stripe.checkout.sessions.create({ line_items: [{ price: item.stripePriceId, quantity }] })`.
- El endpoint del Club puede crear el `Stripe Customer` al registrarse.
