import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { slugify } from "@/lib/utils";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json();
  const slug = body.slug || slugify(body.name);
  // Replace images: delete old, create new
  await db.productImage.deleteMany({ where: { productId: id } });
  const product = await db.product.update({
    where: { id },
    data: {
      name: body.name,
      slug,
      description: body.description || "",
      shortDesc: body.shortDesc || null,
      price: body.price,
      compareAt: body.compareAt,
      sku: body.sku || null,
      stock: body.stock,
      weightGr: body.weightGr,
      active: body.active,
      featured: body.featured,
      brand: body.brand || null,
      flavor: body.flavor || null,
      servings: body.servings,
      categoryId: body.categoryId || null,
      images: {
        create: (body.images || []).map((img: { url: string; alt?: string }, i: number) => ({
          url: img.url,
          alt: img.alt || null,
          order: i,
        })),
      },
    },
  });
  return NextResponse.json(product);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  await db.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
