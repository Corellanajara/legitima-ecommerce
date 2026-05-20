import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";

const url = process.env.DATABASE_URL || "file:./prisma/dev.db";
const filename = url.replace(/^file:/, "");
const adapter = new PrismaBetterSqlite3({ url: `file:${filename}` });
const db = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding LEGÍTIMA...");

  // Admin user
  const password = await bcrypt.hash("admin123", 10);
  await db.adminUser.upsert({
    where: { email: "admin@legitima.cl" },
    update: {},
    create: { email: "admin@legitima.cl", name: "Admin", password, role: "admin" },
  });
  console.log("✔ Admin: admin@legitima.cl / admin123");

  // Settings
  const settings: Record<string, string> = {
    storeName: "LEGÍTIMA",
    tagline: "Suplementos deportivos premium",
    heroTitle: "RENDIMIENTO LEGÍTIMO",
    heroSubtitle:
      "Proteínas, creatinas y multivitamínicos de la más alta calidad. Sin filtros, sin atajos.",
    heroCta: "Ver productos",
    freeShippingNote: "Despachos GRATIS en La Serena y Coquimbo",
    whatsapp: "+56912345678",
    instagram: "legitimasport",
    email: "contacto@legitima.cl",
  };
  for (const [key, value] of Object.entries(settings)) {
    await db.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }
  console.log("✔ Settings");

  // Shipping zones
  const zonesData = [
    { name: "La Serena / Coquimbo", regions: "Coquimbo", cost: 0, freeOver: null, order: 1 },
    { name: "Región Metropolitana", regions: "Metropolitana", cost: 4990, freeOver: 50000, order: 2 },
    { name: "Resto de Chile", regions: "Arica y Parinacota,Tarapacá,Antofagasta,Atacama,Valparaíso,O'Higgins,Maule,Ñuble,Biobío,Araucanía,Los Ríos,Los Lagos,Aysén,Magallanes", cost: 6990, freeOver: 80000, order: 3 },
  ];
  for (const z of zonesData) {
    const existing = await db.shippingZone.findFirst({ where: { name: z.name } });
    if (!existing) await db.shippingZone.create({ data: z });
  }
  console.log("✔ Shipping zones");

  // Categories
  const cats = [
    { name: "Proteínas", slug: "proteinas", description: "Whey, isolate y proteínas vegetales", order: 1 },
    { name: "Creatinas", slug: "creatinas", description: "Monohidrato puro y certificado", order: 2 },
    { name: "Multivitamínicos", slug: "multivitaminicos", description: "Soporte diario integral", order: 3 },
    { name: "Pre-entrenos", slug: "pre-entrenos", description: "Energía y focus para tus mejores sesiones", order: 4 },
  ];
  const catRecords: Record<string, string> = {};
  for (const c of cats) {
    const cat = await db.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
    catRecords[c.slug] = cat.id;
  }
  console.log("✔ Categories");

  // Coupon
  const c = await db.coupon.findUnique({ where: { code: "BIENVENIDA10" } });
  if (!c) {
    await db.coupon.create({
      data: { code: "BIENVENIDA10", type: "percent", value: 10, minTotal: 20000 },
    });
  }
  console.log("✔ Coupons (BIENVENIDA10 — 10% off, min $20.000)");

  // Products
  const products = [
    {
      slug: "whey-protein-legitima-1kg",
      name: "Whey Protein LEGÍTIMA 1kg",
      brand: "LEGÍTIMA",
      flavor: "Chocolate",
      servings: 30,
      weightGr: 1000,
      price: 24990,
      compareAt: 29990,
      stock: 25,
      featured: true,
      category: "proteinas",
      shortDesc: "Concentrado de suero, 24g de proteína por porción.",
      description:
        "Whey concentrada premium con 24g de proteína por scoop. Bajo en grasa, alta absorción. Ideal post-entreno.",
      images: ["https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=800"],
    },
    {
      slug: "creatina-monohidrato-300g",
      name: "Creatina Monohidratada Pura 300g",
      brand: "LEGÍTIMA",
      flavor: "Sin sabor",
      servings: 60,
      weightGr: 300,
      price: 14990,
      compareAt: null,
      stock: 40,
      featured: true,
      category: "creatinas",
      shortDesc: "Creapure® micronizada. 5g por porción.",
      description:
        "Creatina monohidrato micronizada de la más alta pureza. 60 porciones. Sin aditivos.",
      images: ["https://images.unsplash.com/photo-1579722821273-0f6c1b5d0c4d?w=800"],
    },
    {
      slug: "multivitaminico-daily",
      name: "Multivitamínico Daily Pack",
      brand: "LEGÍTIMA",
      servings: 30,
      price: 18990,
      stock: 60,
      featured: true,
      category: "multivitaminicos",
      shortDesc: "Soporte diario con 23 vitaminas y minerales.",
      description:
        "Complejo multivitamínico premium para atletas y personas activas. Vitaminas A, C, D, E, complejo B, zinc, magnesio y más.",
      images: ["https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800"],
    },
    {
      slug: "pre-entreno-blast",
      name: "Pre-Workout Blast 300g",
      brand: "LEGÍTIMA",
      flavor: "Frutos rojos",
      servings: 30,
      weightGr: 300,
      price: 21990,
      stock: 15,
      featured: true,
      category: "pre-entrenos",
      shortDesc: "Cafeína, beta-alanina y L-citrulina.",
      description:
        "Pre-entreno potente con 200mg de cafeína, 3g de beta-alanina y 6g de L-citrulina. Energía limpia, sin caída.",
      images: ["https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?w=800"],
    },
    {
      slug: "isolate-protein-2lb",
      name: "Isolate Protein 2lb",
      brand: "LEGÍTIMA",
      flavor: "Vainilla",
      servings: 28,
      weightGr: 907,
      price: 32990,
      compareAt: 37990,
      stock: 12,
      category: "proteinas",
      shortDesc: "27g de proteína aislada por porción. 0g azúcar.",
      description: "Proteína de suero aislada. Sin lactosa, sin grasa. Máxima absorción y pureza.",
      images: ["https://images.unsplash.com/photo-1610725664285-7c57e6eeac3f?w=800"],
    },
  ];

  for (const p of products) {
    const exists = await db.product.findUnique({ where: { slug: p.slug } });
    if (exists) continue;
    await db.product.create({
      data: {
        slug: p.slug,
        name: p.name,
        brand: p.brand,
        flavor: p.flavor,
        servings: p.servings,
        weightGr: p.weightGr,
        price: p.price,
        compareAt: p.compareAt,
        stock: p.stock,
        featured: p.featured ?? false,
        shortDesc: p.shortDesc,
        description: p.description,
        categoryId: catRecords[p.category],
        images: { create: p.images.map((url, i) => ({ url, order: i })) },
      },
    });
  }
  console.log(`✔ ${products.length} products`);
  console.log("\n✅ Done. Admin: http://localhost:3000/admin/login");
}

main().finally(() => db.$disconnect());
