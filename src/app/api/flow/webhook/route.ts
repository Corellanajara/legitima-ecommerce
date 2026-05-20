import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getFlowPaymentStatus } from "@/lib/flow";

// Flow webhook: x-www-form-urlencoded with `token` field
export async function POST(req: NextRequest) {
  const form = await req.formData();
  const token = String(form.get("token") || "");
  if (!token) return NextResponse.json({ error: "missing token" }, { status: 400 });

  const order = await db.order.findFirst({ where: { flowToken: token } });
  if (!order) return NextResponse.json({ error: "order not found" }, { status: 404 });

  const status = await getFlowPaymentStatus(token);
  // Flow status: 1=pending, 2=paid, 3=rejected, 4=cancelled
  const paid = status.status === 2;
  await db.order.update({
    where: { id: order.id },
    data: {
      paymentStatus: paid ? "paid" : status.status === 1 ? "pending" : "failed",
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

  return NextResponse.json({ ok: true });
}
