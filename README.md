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

---

## Fase 2 — Pedidos en línea (carrito + WhatsApp + factura por correo)

### Flujo
1. El cliente agrega productos desde el **Menú** (botón *Agregar*, o *Adiciones* / *Elegir* para salsas extra, tamaños y bebida del combo).
2. El carrito (ícono en el Navbar o barra inferior en móvil) se guarda en `localStorage`.
3. En el panel elige **Pickup** (sede OBT o Food Truck Goldenrod) o **Delivery**, y escribe nombre, teléfono, correo (opcional), dirección y notas.
4. **Confirmar pedido** → `POST /api/orders`:
   - el servidor **recalcula precios e impuesto desde el catálogo** (no confía en el navegador),
   - genera el número de orden `DJ-2026-1203-K7Q4M`,
   - envía la **factura/comanda HTML** a `djeankusa@gmail.com` con Resend.
5. Enseguida se abre **WhatsApp** (551-221-1788) con el mismo número de orden y el resumen.

Si Resend no está configurado o falla, el pedido **igual continúa por WhatsApp** (nunca se bloquea al cliente). Si el servidor no responde, el número de orden se genera en el navegador.

### Archivos
| Archivo | Rol |
|---|---|
| `src/data/restaurant.ts` | `shop` (impuesto 6.5%, correo, delivery) y `menu` con `optionGroups` |
| `src/context/CartContext.tsx` | Estado global del carrito + localStorage |
| `src/components/cart/*` | `CartButton`, `CartDrawer`, `ProductModal`, `QuantityStepper`, `CartToast` |
| `src/lib/cart.ts` | Precios, validación de opciones y totales (cliente y servidor) |
| `src/lib/order.ts` | Número de orden, fecha y mensaje de WhatsApp |
| `src/lib/invoice.ts` | HTML del correo-factura |
| `src/app/api/orders/route.ts` | API de pedidos + Resend |

### Variables de entorno (Vercel)
| Variable | ¿Obligatoria? | Ejemplo |
|---|---|---|
| `RESEND_API_KEY` | Sí, para enviar correos | `re_xxx…` |
| `ORDER_EMAIL_FROM` | No | `Donde Jeank Pedidos <pedidos@donde-jeank.us>` |
| `ORDER_EMAIL_TO` | No | `djeankusa@gmail.com` (por defecto) |

### Editar el catálogo
- Precio, nombre, descripción, badges (`tags`) → `menu` en `src/data/restaurant.ts`.
- Adiciones / salsas extra → grupos reutilizables `salsasExtra`, `adicionesPerro`, `adicionesHamburguesa`, `bebidaCombo`, `tamanoSalsa`.
- Producto agotado → `available: false`.
- Foto → `image: "/images/menu/archivo.jpg"` (sin `image` se ve el placeholder).
- Impuesto → `shop.taxRate`.

### Siguiente paso: Stripe Checkout
Instrucciones paso a paso en el comentario **"PUNTO DE EXTENSIÓN: STRIPE CHECKOUT"** de `src/app/api/orders/route.ts`. Los productos ya tienen el campo `stripePriceId`.

---

## Tienda de Salsas + envío nacional

Sección `#salsas` (`src/components/sections/SauceShop.tsx`), con enlace en la navegación:

1. **Historia**: textos en `sauceShop.story` (`src/data/restaurant.ts`).
2. **Catálogo**: `sauceShop.products`, Salsa Tártara y Salsa de Piña, solo en frasco de **12 oz a $11.99** (`SAUCE_PRICE`). Se pueden pedir con **Envío USA**, Pickup o Delivery.
3. **Cotizador**: dirección, ciudad, estado y ZIP → `POST /api/shipping/quote`. Muestra subtotal de salsas + envío + impuesto + total, y el botón *Pedir con envío* abre el carrito en el modo **Envío USA**.

### Reglas de envío (`shippingConfig`)
- Costo = `base de la zona + libras × tarifa por lb + empaque frío`. 6 zonas desde Orlando (FL → AK/HI).
- `weightOz` de cada presentación = peso real del paquete (frasco + vidrio + protección).
- `requiresCold: true` suma `coldPackFee` (caja térmica) una vez por envío.
- Envío gratis desde `freeShippingThreshold` (excepto AK/HI). `null` lo desactiva.
- Máximo `maxWeightLb`; más pesado se cotiza por WhatsApp.
- ⚠️ **Las tarifas son de referencia: cámbialas por las reales de tu paquetería.**

### Seguridad del flujo
- El servidor recalcula el envío en `/api/orders` y nunca usa el costo que manda el navegador.
- En el modo **Envío USA** solo se aceptan productos con `shippable: true`. Si el carrito tiene comida del restaurante, el pedido se bloquea y el carrito ofrece quitarla o cambiar a Pickup.
- La cotización guarda una "huella" del carrito y el destino: si cambian, se vuelve a cotizar sola.

### Impuestos
- `taxExempt` por producto y `shippingConfig.floridaTaxOnlyInState` (cobrar 6.5% solo si el destino es Florida). **Confírmalo con tu contador.**

### Tarifas en vivo (siguiente paso)
Reemplaza `quoteShipping` en `/api/shipping/quote` y `/api/orders` por Shippo, EasyPost o la API de UPS/USPS. El tipo `ShippingQuote` no cambia, así que la UI sigue igual.

---

## Idiomas (ES / EN), menú 1126 y logos oficiales

### Idioma
- Selector **ES | EN** en el header (siempre visible, también en móvil). Cambia todo al instante y se recuerda en el navegador (`localStorage: dj-lang`). Por defecto: Español.
- Textos de la interfaz: `src/i18n/dictionary.ts` (`es` y `en` deben tener las mismas llaves; TypeScript avisa si falta una).
- Textos de datos (menú, sedes, historia, salsas, club…): en `src/data/restaurant.ts` con `t2("español", "english")`.
- Lo que recibe el restaurante (WhatsApp y factura por correo) **siempre va en español**, aunque el cliente compre en inglés.
- Las APIs reciben `lang` y responden los errores en el idioma del cliente (`src/lib/messages.ts`).

### Menú (Menu 1126.pdf)
8 categorías: Hamburguesas · Choriburgers · Hamburguesas Gourmet · Desgranados · Salchipapas · Perros · Papas Locas · Tunea tu Burger.
- "Tunea tu burger" funciona como categoría y como selector de adiciones dentro de cada hamburguesa.
- Nota del menú (`menuNote`): todos los productos incluyen salsa de piña y tártara (las únicas salsas).
- Tienda de salsas: solo Tártara y Piña, frasco de 12 oz a $11.99.

### Logos
Originales en `public/images/logo1.jpeg … logo4.jpeg`. Versiones recortadas y con fondo transparente en `public/images/brand/` (cara, wordmark, wordmark con bandera, sello, logo completo). Favicon: `src/app/icon.png`.

### Color
Naranja de marca `#FF8C1A` (tono del menú impreso), hover `#F27B00`, claro `#FFB347`. El gradiente de títulos ya no termina en rojo.
