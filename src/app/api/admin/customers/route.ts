import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

type AddressInput = {
  street: string;
  number?: string;
  apt?: string;
  city: string;
  region: string;
  zipCode?: string;
  isDefault?: boolean;
};

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json();
  const email = String(body.email || "").toLowerCase().trim();
  if (!email) return NextResponse.json({ error: "email requerido" }, { status: 400 });

  const customer = await db.customer.upsert({
    where: { email },
    update: {
      phone: body.phone || null,
      firstName: body.firstName,
      lastName: body.lastName,
      rut: body.rut || null,
    },
    create: {
      email,
      phone: body.phone || null,
      firstName: body.firstName,
      lastName: body.lastName,
      rut: body.rut || null,
      addresses: body.addresses
        ? {
            create: (body.addresses as AddressInput[]).map((a) => ({
              street: a.street,
              number: a.number || null,
              apt: a.apt || null,
              city: a.city,
              region: a.region,
              zipCode: a.zipCode || null,
              isDefault: a.isDefault ?? false,
            })),
          }
        : undefined,
    },
    include: { addresses: true },
  });

  return NextResponse.json(customer);
}
