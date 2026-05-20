import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// Mock-only endpoint to simulate Flow confirming a payment
export async function POST(req: NextRequest) {
  if (process.env.FLOW_MOCK !== "true") {
    return NextResponse.json({ error: "Mock disabled" }, { status: 403 });
  }
  const form = await req.formData();
  const token = String(form.get("token") || "");
  const orderNumberStr = String(form.get("orderId") || "");
  const result = String(form.get("result") || "success");

  const orderNumber = parseInt(orderNumberStr, 10);
  const order = await db.order.findUnique({ where: { number: orderNumber } });
  if (!order || order.flowToken !== token) {
    return NextResponse.redirect(buildUrl(req, "/"));
  }

  const paid = result === "success";
  await db.order.update({
    where: { id: order.id },
    data: {
      paymentStatus: paid ? "paid" : "failed",
      status: paid ? "paid" : order.status,
      paidAt: paid ? new Date() : null,
    },
  });

  if (paid) {
    const items = await db.orderItem.findMany({ where: { orderId: order.id } });
    for (const it of items) {
      await db.product.update({
        where: { id: it.productId },
        data: { stock: { decrement: it.quantity } },
      });
    }
  }

  return NextResponse.redirect(buildUrl(req, `/orden/${order.number}`));
}

function buildUrl(req: NextRequest, path: string) {
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  const proto = req.headers.get("x-forwarded-proto") || "http";
  if (host) return new URL(path, `${proto}://${host}`);
  return new URL(path, req.url);
}
