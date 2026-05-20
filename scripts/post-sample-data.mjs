// Posts sample customers, coupons and orders via the admin API.
// Run: node scripts/post-sample-data.mjs
//
// Reuses the HMAC session-cookie trick from post-sample-products.mjs.

import "dotenv/config";
import crypto from "node:crypto";
import Database from "better-sqlite3";

const BASE = process.env.SITE_URL || "http://localhost:3000";
const SECRET = process.env.NEXTAUTH_SECRET || "dev-secret";
const DB_FILE = (process.env.DATABASE_URL || "file:./dev.db").replace(/^file:/, "");

const db = new Database(DB_FILE, { readonly: false });
const admin = db.prepare("SELECT id, email FROM AdminUser ORDER BY createdAt ASC LIMIT 1").get();
if (!admin) throw new Error("No AdminUser found — run `npm run seed` first.");

function sign(data) {
  return crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
}
const payload = Buffer.from(JSON.stringify({ uid: admin.id, email: admin.email, exp: Date.now() + 3600_000 })).toString("base64url");
const cookie = `legitima_admin=${payload}.${sign(payload)}`;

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

const products = Object.fromEntries(
  db.prepare("SELECT slug, id, price FROM Product").all().map((p) => [p.slug, p]),
);
const zones = Object.fromEntries(
  db.prepare("SELECT name, id FROM ShippingZone").all().map((z) => [z.name, z.id]),
);

// ─────── COUPONS ───────────────────────────────────────────────────────────
const coupons = [
  { code: "VERANO15", type: "percent", value: 15, minTotal: 25000 },
  { code: "BLACK20", type: "percent", value: 20, minTotal: 40000, maxUses: 100 },
  { code: "ENVIOFREE", type: "free_shipping", value: 0 },
  { code: "BIENVENIDO5000", type: "fixed", value: 5000, minTotal: 30000 },
  { code: "ATLETA10", type: "percent", value: 10, maxUses: 200 },
];
for (const c of coupons) {
  const exists = db.prepare("SELECT id FROM Coupon WHERE code = ?").get(c.code);
  if (exists) { console.log(`· Coupon exists: ${c.code}`); continue; }
  const created = await api("POST", "/api/admin/coupons", c);
  console.log(`✔ Coupon: ${created.code} (${c.type} ${c.value})`);
}

// ─────── CUSTOMERS ─────────────────────────────────────────────────────────
const customers = [
  {
    email: "javiera.morales@example.cl",
    firstName: "Javiera",
    lastName: "Morales",
    phone: "+56987654321",
    rut: "18.234.567-8",
    addresses: [{ street: "Av. Francisco de Aguirre", number: "245", city: "La Serena", region: "Coquimbo", zipCode: "1700000", isDefault: true }],
  },
  {
    email: "matias.fuentes@example.cl",
    firstName: "Matías",
    lastName: "Fuentes",
    phone: "+56956781234",
    rut: "19.876.543-2",
    addresses: [{ street: "Los Carrera", number: "1820", apt: "302", city: "Coquimbo", region: "Coquimbo", isDefault: true }],
  },
  {
    email: "constanza.rivas@example.cl",
    firstName: "Constanza",
    lastName: "Rivas",
    phone: "+56934567890",
    rut: "17.543.210-9",
    addresses: [{ street: "Av. Providencia", number: "2456", apt: "1102", city: "Santiago", region: "Metropolitana", zipCode: "7500000", isDefault: true }],
  },
  {
    email: "diego.salinas@example.cl",
    firstName: "Diego",
    lastName: "Salinas",
    phone: "+56923456789",
    rut: "16.987.654-3",
    addresses: [{ street: "Pedro Pablo Muñoz", number: "780", city: "La Serena", region: "Coquimbo", isDefault: true }],
  },
  {
    email: "paula.contreras@example.cl",
    firstName: "Paula",
    lastName: "Contreras",
    phone: "+56945678901",
    rut: "20.123.456-7",
    addresses: [{ street: "Avenida Argentina", number: "1450", city: "Valparaíso", region: "Valparaíso", isDefault: true }],
  },
  {
    email: "felipe.toro@example.cl",
    firstName: "Felipe",
    lastName: "Toro",
    phone: "+56912345678",
    rut: "15.456.789-0",
    addresses: [{ street: "Diego Portales", number: "330", apt: "5B", city: "Concepción", region: "Biobío", isDefault: true }],
  },
];
for (const c of customers) {
  const created = await api("POST", "/api/admin/customers", c);
  console.log(`✔ Customer: ${created.email}`);
}

// ─────── ORDERS ────────────────────────────────────────────────────────────
const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString();

const orders = [
  {
    customer: { email: "javiera.morales@example.cl", firstName: "Javiera", lastName: "Morales", phone: "+56987654321", rut: "18.234.567-8" },
    shipping: { street: "Av. Francisco de Aguirre", number: "245", city: "La Serena", region: "Coquimbo", zoneId: zones["La Serena / Coquimbo"] },
    items: [
      { productId: products["whey-protein-legitima-1kg"].id, quantity: 1 },
      { productId: products["creatina-monohidrato-300g"].id, quantity: 1 },
    ],
    status: "delivered",
    notes: "Cliente frecuente. Llamar antes de entregar.",
    createdAt: daysAgo(15),
  },
  {
    customer: { email: "matias.fuentes@example.cl", firstName: "Matías", lastName: "Fuentes", phone: "+56956781234" },
    shipping: { street: "Los Carrera", number: "1820", apt: "302", city: "Coquimbo", region: "Coquimbo", zoneId: zones["La Serena / Coquimbo"] },
    items: [
      { productId: products["isolate-protein-2lb"].id, quantity: 1 },
      { productId: products["bcaa-211-250g"].id, quantity: 2 },
    ],
    couponCode: "VERANO15",
    status: "shipped",
    createdAt: daysAgo(3),
  },
  {
    customer: { email: "constanza.rivas@example.cl", firstName: "Constanza", lastName: "Rivas", phone: "+56934567890" },
    shipping: { street: "Av. Providencia", number: "2456", apt: "1102", city: "Santiago", region: "Metropolitana", zip: "7500000", zoneId: zones["Región Metropolitana"] },
    items: [
      { productId: products["proteina-vegana-1kg"].id, quantity: 1 },
      { productId: products["multivitaminico-daily"].id, quantity: 1 },
      { productId: products["omega-3-ultra-90caps"].id, quantity: 1 },
    ],
    couponCode: "ENVIOFREE",
    status: "paid",
    createdAt: daysAgo(1),
  },
  {
    customer: { email: "diego.salinas@example.cl", firstName: "Diego", lastName: "Salinas", phone: "+56923456789" },
    shipping: { street: "Pedro Pablo Muñoz", number: "780", city: "La Serena", region: "Coquimbo", zoneId: zones["La Serena / Coquimbo"] },
    items: [
      { productId: products["pre-entreno-blast"].id, quantity: 1 },
      { productId: products["creatina-hcl-200g"].id, quantity: 1 },
    ],
    status: "processing",
    createdAt: daysAgo(2),
  },
  {
    customer: { email: "paula.contreras@example.cl", firstName: "Paula", lastName: "Contreras", phone: "+56945678901" },
    shipping: { street: "Avenida Argentina", number: "1450", city: "Valparaíso", region: "Valparaíso", zoneId: zones["Resto de Chile"] },
    items: [
      { productId: products["whey-protein-legitima-1kg"].id, quantity: 2 },
      { productId: products["glutamina-pura-300g"].id, quantity: 1 },
    ],
    couponCode: "BLACK20",
    status: "pending",
    createdAt: daysAgo(0),
  },
  {
    customer: { email: "felipe.toro@example.cl", firstName: "Felipe", lastName: "Toro", phone: "+56912345678" },
    shipping: { street: "Diego Portales", number: "330", apt: "5B", city: "Concepción", region: "Biobío", zoneId: zones["Resto de Chile"] },
    items: [
      { productId: products["isolate-protein-2lb"].id, quantity: 1 },
      { productId: products["pre-workout-focus-sin-cafeina"].id, quantity: 1 },
    ],
    status: "cancelled",
    notes: "Cancelado por el cliente — duplicado.",
    createdAt: daysAgo(8),
  },
  {
    customer: { email: "javiera.morales@example.cl", firstName: "Javiera", lastName: "Morales", phone: "+56987654321" },
    shipping: { street: "Av. Francisco de Aguirre", number: "245", city: "La Serena", region: "Coquimbo", zoneId: zones["La Serena / Coquimbo"] },
    items: [
      { productId: products["multivitaminico-daily"].id, quantity: 2 },
    ],
    couponCode: "ATLETA10",
    status: "delivered",
    createdAt: daysAgo(40),
  },
];

for (const o of orders) {
  const created = await api("POST", "/api/admin/orders", o);
  console.log(`✔ Order #${created.number} — ${created.status} — total ${created.total}`);
}

console.log("\n✅ Done.");
