import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { createFlowPayment } from "@/lib/flow";

const schema = z.object({
  customer: z.object({
    email: z.string().email(),
    phone: z.string().min(6),
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    rut: z.string().optional(),
  }),
  shipping: z.object({
    street: z.string().min(1),
    number: z.string().optional(),
    apt: z.string().optional(),
    city: z.string().min(1),
    region: z.string().min(1),
    zip: z.string().optional(),
    zoneId: z.string().optional(),
  }),
  notes: z.string().optional(),
  items: z.array(z.object({ productId: z.string(), quantity: z.number().int().positive() })).min(1),
  couponCode: z.string().optional(),
});

export async function POST(req: NextRequest) {
  let parsed;
  try {
    parsed = schema.parse(await req.json());
  } catch (e) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  // Load products + validate stock
  const products = await db.product.findMany({
    where: { id: { in: parsed.items.map((i) => i.productId) }, active: true },
    include: { images: { orderBy: { order: "asc" }, take: 1 } },
  });

  const itemsRich = parsed.items.map((i) => {
    const p = products.find((pp: { id: string }) => pp.id === i.productId);
    if (!p) throw new Error(`Producto no encontrado: ${i.productId}`);
    if (p.stock < i.quantity) throw new Error(`Stock insuficiente para ${p.name}`);
    return { p, qty: i.quantity };
  });

  const subtotal = itemsRich.reduce((s, { p, qty }) => s + p.price * qty, 0);

  // Shipping
  let shippingCost = 0;
  let shippingZoneId: string | null = null;
  if (parsed.shipping.zoneId) {
    const zone = await db.shippingZone.findUnique({ where: { id: parsed.shipping.zoneId } });
    if (zone) {
      shippingZoneId = zone.id;
      shippingCost = zone.freeOver && subtotal >= zone.freeOver ? 0 : zone.cost;
    }
  }

  // Coupon
  let discount = 0;
  let couponCode: string | null = null;
  let freeShipping = false;
  if (parsed.couponCode) {
    const c = await db.coupon.findUnique({ where: { code: parsed.couponCode.toUpperCase() } });
    if (c && c.active && (!c.expiresAt || c.expiresAt > new Date()) && (!c.maxUses || c.uses < c.maxUses) && (!c.minTotal || subtotal >= c.minTotal)) {
      if (c.type === "percent") discount = Math.round((subtotal * c.value) / 100);
      else if (c.type === "fixed") discount = Math.min(c.value, subtotal);
      else if (c.type === "free_shipping") freeShipping = true;
      couponCode = c.code;
    }
  }
  if (freeShipping) shippingCost = 0;

  const total = Math.max(0, subtotal + shippingCost - discount);

  // Find or create customer
  const customer = await db.customer.upsert({
    where: { email: parsed.customer.email.toLowerCase() },
    update: {
      phone: parsed.customer.phone,
      firstName: parsed.customer.firstName,
      lastName: parsed.customer.lastName,
      rut: parsed.customer.rut,
    },
    create: {
      email: parsed.customer.email.toLowerCase(),
      phone: parsed.customer.phone,
      firstName: parsed.customer.firstName,
      lastName: parsed.customer.lastName,
      rut: parsed.customer.rut,
    },
  });

  // Generate sequential order number
  const last = await db.order.findFirst({ orderBy: { number: "desc" } });
  const nextNumber = (last?.number ?? 1000) + 1;

  const order = await db.order.create({
    data: {
      number: nextNumber,
      customerId: customer.id,
      email: parsed.customer.email,
      phone: parsed.customer.phone,
      firstName: parsed.customer.firstName,
      lastName: parsed.customer.lastName,
      rut: parsed.customer.rut,
      shippingStreet: parsed.shipping.street,
      shippingNumber: parsed.shipping.number,
      shippingApt: parsed.shipping.apt,
      shippingCity: parsed.shipping.city,
      shippingRegion: parsed.shipping.region,
      shippingZip: parsed.shipping.zip,
      shippingZoneId,
      notes: parsed.notes,
      subtotal,
      shippingCost,
      discount,
      couponCode,
      total,
      items: {
        create: itemsRich.map(({ p, qty }) => ({
          productId: p.id,
          name: p.name,
          price: p.price,
          quantity: qty,
          image: p.images[0]?.url,
        })),
      },
    },
  });

  // Derive site URL from the request so the flow works regardless of how the
  // user reached the dev server (localhost, LAN IP, ngrok, etc.). Fall back to
  // the env var for server-internal contexts.
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  const proto = req.headers.get("x-forwarded-proto") || "http";
  const siteUrl = host ? `${proto}://${host}` : (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000");
  const flow = await createFlowPayment({
    commerceOrder: String(order.number),
    amount: total,
    subject: `Pedido LEGÍTIMA #${order.number}`,
    email: parsed.customer.email,
    urlConfirmation: `${siteUrl}/api/flow/webhook`,
    urlReturn: `${siteUrl}/orden/${order.number}`,
    baseUrl: siteUrl,
  });

  await db.order.update({
    where: { id: order.id },
    data: { flowToken: flow.token, flowOrderId: flow.flowOrder },
  });

  if (couponCode) {
    await db.coupon.update({ where: { code: couponCode }, data: { uses: { increment: 1 } } });
  }

  return NextResponse.json({ orderId: order.id, orderNumber: order.number, paymentUrl: flow.url });
}
