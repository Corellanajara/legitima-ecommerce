# LEGÍTIMA — E-commerce

Tienda online autoadministrable para **LEGÍTIMA** (proteínas, creatinas, multivitamínicos).

Stack: **Next.js 16 (App Router) · TypeScript · Tailwind v4 · Prisma 7 + SQLite · Flow (Chile) · Zustand**

---

## Funcionalidades

### Storefront (público)
- Home con hero, categorías, productos destacados y CTA.
- Catálogo con filtros por categoría.
- Página de producto con galería, stock, descripción, agregar al carrito y "comprar ahora".
- Carrito persistente (localStorage).
- Checkout con datos del cliente, dirección, cupón y cálculo de envío por región.
- Integración de pagos con **Flow** (modo mock activado por defecto para desarrollo).
- Página de confirmación de orden con estado de pago.
- Tema oscuro con acento verde neón (estilo Legitima Instagram).

### Panel admin (`/admin`)
- **Dashboard** con KPIs (ventas, pedidos, productos, clientes), pedidos recientes y stock bajo.
- **Productos**: CRUD completo con subida de imágenes, variantes (marca, sabor, porciones, peso), precio comparativo, stock, SKU, destacado, activo/oculto.
- **Categorías**: crear, renombrar, ocultar, eliminar.
- **Pedidos**: listado filtrable por estado, detalle con cambio de estado (pending → paid → processing → shipped → delivered).
- **Clientes**: listado con total comprado y cantidad de pedidos.
- **Cupones**: porcentaje, monto fijo, envío gratis. Con mínimo de compra.
- **Zonas de envío**: configurables por regiones con costo y envío gratis sobre cierto monto.
- **Ajustes**: editar nombre, hero, WhatsApp, Instagram, email — sin tocar código.

---

## Cómo empezar

```bash
npm install
npx prisma migrate dev          # crea la base SQLite
npm run seed                     # carga admin, productos, categorías, cupón y zonas demo
npm run dev
```

Abrí:
- **Tienda**: http://localhost:3000
- **Admin**: http://localhost:3000/admin/login
  - email: `admin@legitima.cl`
  - password: `admin123`

---

## Flow (pasarela de pago)

El cliente está en **modo mock** por defecto (`FLOW_MOCK=true` en `.env`). Al pagar, se redirige a una pantalla local de simulación con botones "pago exitoso" / "pago fallido" para probar el flujo completo sin credenciales reales.

Para pasar a producción, en `.env`:

```env
FLOW_MOCK=false
FLOW_API_KEY=tu_api_key
FLOW_SECRET_KEY=tu_secret_key
FLOW_API_URL=https://www.flow.cl/api          # prod
# FLOW_API_URL=https://sandbox.flow.cl/api     # sandbox
NEXT_PUBLIC_SITE_URL=https://tudominio.cl
```

El webhook de confirmación queda en: `POST /api/flow/webhook` — esta URL debe ser pública (Flow la llama tras el pago).

**Implementación de Flow**: ver `src/lib/flow.ts`. Firma HMAC-SHA256 de los parámetros ordenados alfabéticamente según la doc oficial de Flow.

---

## Estructura

```
src/
  app/
    (store)/              # Storefront (público)
      page.tsx            # Home
      tienda/             # Catálogo
      producto/[slug]/    # Detalle de producto
      carrito/            # Carrito
      checkout/           # Checkout + página mock de Flow
      orden/[number]/     # Confirmación de orden
    admin/
      login/              # Login admin (público)
      (protected)/        # Panel — requiere sesión
    api/
      orders/             # Crear orden + iniciar pago Flow
      coupons/validate/   # Validar cupón
      flow/webhook/       # Webhook de Flow
      flow/mock-confirm/  # Simulador de Flow (solo en modo mock)
      admin/              # APIs del panel admin
  components/store/       # UI de la tienda
  lib/
    db.ts                 # Cliente Prisma (singleton)
    auth.ts               # Sesión admin (cookie firmada HMAC)
    cart.ts               # Estado del carrito (Zustand + persist)
    flow.ts               # Cliente Flow (con modo mock)
    settings.ts           # Settings de la tienda (key/value)
    utils.ts              # formatCLP, slugify, regiones
  generated/prisma/       # Cliente Prisma generado
prisma/
  schema.prisma           # Modelo de datos
  seed.ts                 # Datos iniciales
```

---

## Modelo de datos

Modelos principales (ver `prisma/schema.prisma`):

- **Product** + **ProductImage** + **Category**
- **Customer** + **Address**
- **Order** + **OrderItem**
- **Coupon** (percent / fixed / free_shipping)
- **ShippingZone** (regiones, costo, envío gratis sobre monto)
- **Setting** (key/value para ajustes editables)
- **AdminUser** (email + bcrypt password)

---

## Deploy

El stack soporta cualquier deploy de Next.js. Recomendaciones:

- **Vercel + Postgres**: cambiar `provider = "postgresql"` en `prisma/schema.prisma`, setear `DATABASE_URL` y correr `prisma migrate deploy`. Las imágenes deberían moverse a un servicio (Cloudinary, Vercel Blob, S3) — el actual `/api/admin/upload` guarda en `/public/uploads` que no persiste en serverless.
- **VPS**: `npm run build && npm start` detrás de Nginx. SQLite funciona perfecto.

---

## Próximos pasos sugeridos

- Cambiar imágenes a Cloudinary/S3 si vas a deploy serverless.
- Email transaccional con la confirmación de orden (Resend / SendGrid).
- Integrar Chilexpress / Starken para envíos automatizados.
- Reseñas y valoraciones de producto.
- Programa de fidelidad / puntos.
- Dashboard con gráficos (recharts) en `/admin`.
