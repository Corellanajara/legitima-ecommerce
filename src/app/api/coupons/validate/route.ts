import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const { code, subtotal } = (await req.json()) as { code?: string; subtotal?: number };
  if (!code || typeof subtotal !== "number") {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }
  const c = await db.coupon.findUnique({ where: { code: code.toUpperCase() } });
  if (!c || !c.active) return NextResponse.json({ error: "Cupón no encontrado" }, { status: 404 });
  if (c.expiresAt && c.expiresAt < new Date()) return NextResponse.json({ error: "Cupón expirado" }, { status: 400 });
  if (c.maxUses && c.uses >= c.maxUses) return NextResponse.json({ error: "Cupón agotado" }, { status: 400 });
  if (c.minTotal && subtotal < c.minTotal) {
    return NextResponse.json({ error: `Mínimo $${c.minTotal} requerido` }, { status: 400 });
  }

  let discount = 0;
  let freeShipping = false;
  if (c.type === "percent") discount = Math.round((subtotal * c.value) / 100);
  else if (c.type === "fixed") discount = Math.min(c.value, subtotal);
  else if (c.type === "free_shipping") freeShipping = true;

  return NextResponse.json({ code: c.code, discount, freeShipping });
}
