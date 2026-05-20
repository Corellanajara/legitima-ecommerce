import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

type OrderItemInput = { productId: string; quantity: number };

// Admin-side order creation. Bypasses Flow (for seeding/demo data).
// Accepts arbitrary `status` and `paymentStatus`, and an optional `createdAt`.
export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json();

  const products = await db.product.findMany({
    where: { id: { in: (body.items as OrderItemInput[]).map((i) => i.productId) } },
    include: { images: { orderBy: { order: "asc" }, take: 1 } },
  });

  const itemsRich = (body.items as OrderItemInput[]).map((i) => {
    const p = products.find((pp: { id: string }) => pp.id === i.productId);
    if (!p) throw new Error(`Producto no encontrado: ${i.productId}`);
    return { p, qty: i.quantity };
  });

  const subtotal = itemsRich.reduce((s, { p, qty }) => s + p.price * qty, 0);

  let shippingCost = 0;
  let shippingZoneId: string | null = null;
  if (body.shipping?.zoneId) {
    const zone = await db.shippingZone.findUnique({ where: { id: body.shipping.zoneId } });
    if (zone) {
      shippingZoneId = zone.id;
      shippingCost = zone.freeOver && subtotal >= zone.freeOver ? 0 : zone.cost;
    }
  }

  let discount = 0;
  let couponCode: string | null = null;
  if (body.couponCode) {
    const c = await db.coupon.findUnique({ where: { code: String(body.couponCode).toUpperCase() } });
    if (c && c.active) {
      if (c.type === "percent") discount = Math.round((subtotal * c.value) / 100);
      else if (c.type === "fixed") discount = Math.min(c.value, subtotal);
      else if (c.type === "free_shipping") shippingCost = 0;
      couponCode = c.code;
    }
  }

  const total = Math.max(0, subtotal + shippingCost - discount);

  let customerId: string | null = null;
  if (body.customer?.email) {
    const customer = await db.customer.upsert({
      where: { email: String(body.customer.email).toLowerCase() },
      update: {},
      create: {
        email: String(body.customer.email).toLowerCase(),
        phone: body.customer.phone,
        firstName: body.customer.firstName,
        lastName: body.customer.lastName,
        rut: body.customer.rut,
      },
    });
    customerId = customer.id;
  }

  const last = await db.order.findFirst({ orderBy: { number: "desc" } });
  const nextNumber = (last?.number ?? 1000) + 1;

  const status = body.status || "pending";
  const paymentStatus = body.paymentStatus || (status === "paid" || status === "shipped" || status === "delivered" ? "paid" : "pending");

  const order = await db.order.create({
    data: {
      number: nextNumber,
      customerId,
      email: body.customer.email,
      phone: body.customer.phone,
      firstName: body.customer.firstName,
      lastName: body.customer.lastName,
      rut: body.customer.rut || null,
      shippingStreet: body.shipping.street,
      shippingNumber: body.shipping.number || null,
      shippingApt: body.shipping.apt || null,
      shippingCity: body.shipping.city,
      shippingRegion: body.shipping.region,
      shippingZip: body.shipping.zip || null,
      shippingZoneId,
      notes: body.notes || null,
      subtotal,
      shippingCost,
      discount,
      couponCode,
      total,
      status,
      paymentStatus,
      paymentMethod: body.paymentMethod || "flow",
      paidAt: paymentStatus === "paid" ? new Date() : null,
      createdAt: body.createdAt ? new Date(body.createdAt) : undefined,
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

  if (couponCode) {
    await db.coupon.update({ where: { code: couponCode }, data: { uses: { increment: 1 } } });
  }

  return NextResponse.json(order);
}
