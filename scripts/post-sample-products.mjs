// Posts sample products via the admin API using a minted session cookie.
// Run: node scripts/post-sample-products.mjs
//
// Requires the dev server running on http://localhost:3000 and a seeded
// AdminUser. Reuses the same HMAC scheme as src/lib/auth.ts.

import "dotenv/config";
import crypto from "node:crypto";
import Database from "better-sqlite3";

const BASE = process.env.SITE_URL || "http://localhost:3000";
const SECRET = process.env.NEXTAUTH_SECRET || "dev-secret";
const DB_FILE = (process.env.DATABASE_URL || "file:./dev.db").replace(/^file:/, "");

const db = new Database(DB_FILE, { readonly: false });
const admin = db.prepare("SELECT id, email FROM AdminUser ORDER BY createdAt ASC LIMIT 1").get();
if (!admin) throw new Error("No AdminUser found — run `npm run seed` first.");

const cats = Object.fromEntries(
  db.prepare("SELECT slug, id FROM Category").all().map((c) => [c.slug, c.id]),
);

function sign(data) {
  return crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
}
function mintCookie(uid, email) {
  const payload = { uid, email, exp: Date.now() + 1000 * 60 * 60 };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `legitima_admin=${body}.${sign(body)}`;
}
const cookie = mintCookie(admin.id, admin.email);

async function api(method, path, body) {
  const r = await fetch(`${BASE}${path}`, {
    method,
    headers: { "content-type": "application/json", cookie },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) {
    const text = await r.text();
    throw new Error(`${method} ${path} → ${r.status}: ${text}`);
  }
  return r.json();
}

// 1. Fix broken creatina image (404 on Unsplash).
const creatina = db.prepare("SELECT * FROM Product WHERE slug = ?").get("creatina-monohidrato-300g");
if (creatina) {
  await api("PATCH", `/api/admin/products/${creatina.id}`, {
    name: creatina.name,
    slug: creatina.slug,
    description: creatina.description,
    shortDesc: creatina.shortDesc,
    price: creatina.price,
    compareAt: creatina.compareAt,
    sku: creatina.sku,
    stock: creatina.stock,
    weightGr: creatina.weightGr,
    active: !!creatina.active,
    featured: !!creatina.featured,
    brand: creatina.brand,
    flavor: creatina.flavor,
    servings: creatina.servings,
    categoryId: creatina.categoryId,
    images: [
      { url: "https://images.unsplash.com/photo-1599058917765-a780eda07a3e?w=800", alt: "Creatina monohidratada" },
    ],
  });
  console.log("✔ Fixed broken image: creatina-monohidrato-300g");
}

// 2. Create new sample products via POST.
const samples = [
  {
    name: "BCAA 2:1:1 — 250g",
    slug: "bcaa-211-250g",
    shortDesc: "Aminoácidos ramificados para recuperación muscular.",
    description:
      "BCAA premium en proporción 2:1:1 (leucina, isoleucina, valina). 7g por porción. Reduce fatiga y acelera la recuperación post-entreno.",
    price: 16990,
    compareAt: 19990,
    sku: "LEG-BCAA-250",
    stock: 30,
    weightGr: 250,
    active: true,
    featured: false,
    brand: "LEGÍTIMA",
    flavor: "Sandía",
    servings: 35,
    categoryId: cats["proteinas"],
    images: [{ url: "https://images.unsplash.com/photo-1622484212850-eb596d769edc?w=800", alt: "BCAA Sandía" }],
  },
  {
    name: "Proteína Vegana Plant-Based 1kg",
    slug: "proteina-vegana-1kg",
    shortDesc: "Mezcla de arveja, arroz y semilla de cáñamo. 22g de proteína.",
    description:
      "Proteína 100% vegetal sin lácteos ni soya. Perfil aminoacídico completo. Endulzada con stevia. Apta para dietas veganas.",
    price: 27990,
    compareAt: 32990,
    sku: "LEG-PV-1KG",
    stock: 18,
    weightGr: 1000,
    active: true,
    featured: true,
    brand: "LEGÍTIMA",
    flavor: "Cacao",
    servings: 30,
    categoryId: cats["proteinas"],
    images: [{ url: "https://images.unsplash.com/photo-1576678927484-cc907957088c?w=800", alt: "Proteína vegana cacao" }],
  },
  {
    name: "Omega 3 Ultra — 90 cápsulas",
    slug: "omega-3-ultra-90caps",
    shortDesc: "EPA + DHA de alta concentración. 1000mg por cápsula.",
    description:
      "Aceite de pescado purificado, libre de mercurio. 600mg EPA + 400mg DHA por cápsula. Salud cardiovascular, articular y cerebral.",
    price: 19990,
    sku: "LEG-OM3-90",
    stock: 45,
    weightGr: 180,
    active: true,
    featured: false,
    brand: "LEGÍTIMA",
    servings: 90,
    categoryId: cats["multivitaminicos"],
    images: [{ url: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800", alt: "Omega 3 cápsulas" }],
  },
  {
    name: "Pre-Workout Focus Sin Cafeína 250g",
    slug: "pre-workout-focus-sin-cafeina",
    shortDesc: "Energía y focus sin estimulantes. Ideal para entrenos nocturnos.",
    description:
      "Pre-entreno con L-citrulina, beta-alanina, taurina y tirosina. Sin cafeína. Bombeo muscular y focus mental sin afectar el sueño.",
    price: 22990,
    compareAt: 25990,
    sku: "LEG-PWF-250",
    stock: 14,
    weightGr: 250,
    active: true,
    featured: false,
    brand: "LEGÍTIMA",
    flavor: "Maracuyá",
    servings: 25,
    categoryId: cats["pre-entrenos"],
    images: [{ url: "https://images.unsplash.com/photo-1605296867424-35fc25c9212a?w=800", alt: "Pre-workout sin cafeína" }],
  },
  {
    name: "Creatina HCL 200g",
    slug: "creatina-hcl-200g",
    shortDesc: "Creatina clorhidrato — máxima solubilidad, sin retención.",
    description:
      "Creatina HCL micronizada de alta absorción. Sin necesidad de carga. 1.5g por porción. Ideal para quienes sufren molestias gástricas con monohidrato.",
    price: 19990,
    sku: "LEG-CHCL-200",
    stock: 22,
    weightGr: 200,
    active: true,
    featured: false,
    brand: "LEGÍTIMA",
    flavor: "Sin sabor",
    servings: 130,
    categoryId: cats["creatinas"],
    images: [{ url: "https://images.unsplash.com/photo-1612531385446-f7e6d131e1d0?w=800", alt: "Creatina HCL" }],
  },
  {
    name: "Glutamina Pura 300g",
    slug: "glutamina-pura-300g",
    shortDesc: "L-glutamina micronizada. Recuperación e inmunidad.",
    description:
      "L-glutamina pura, sin aditivos. 5g por porción. Soporte para recuperación muscular, salud intestinal y sistema inmune.",
    price: 15990,
    sku: "LEG-GLUT-300",
    stock: 28,
    weightGr: 300,
    active: true,
    featured: false,
    brand: "LEGÍTIMA",
    flavor: "Sin sabor",
    servings: 60,
    categoryId: cats["proteinas"],
    images: [{ url: "https://images.unsplash.com/photo-1579126038374-6064e9370f0f?w=800", alt: "Glutamina" }],
  },
];

for (const p of samples) {
  const exists = db.prepare("SELECT id FROM Product WHERE slug = ?").get(p.slug);
  if (exists) {
    console.log(`· Skipped (exists): ${p.slug}`);
    continue;
  }
  const created = await api("POST", "/api/admin/products", p);
  console.log(`✔ Created: ${created.slug} (${created.id})`);
}

console.log("\n✅ Done.");
