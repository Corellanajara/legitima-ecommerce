import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json();
  const code = String(body.code || "").toUpperCase().trim();
  if (!code) return NextResponse.json({ error: "code requerido" }, { status: 400 });
  const coupon = await db.coupon.create({
    data: {
      code,
      type: body.type || "percent",
      value: Number(body.value ?? 0),
      minTotal: body.minTotal ? Number(body.minTotal) : null,
      maxUses: body.maxUses ? Number(body.maxUses) : null,
      active: body.active !== false,
      expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
    },
  });
  return NextResponse.json(coupon);
}
