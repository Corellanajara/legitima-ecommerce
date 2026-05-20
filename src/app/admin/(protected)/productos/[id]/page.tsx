import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ProductForm } from "../ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { images: { orderBy: { order: "asc" } } } }),
    db.category.findMany({ orderBy: { order: "asc" } }),
  ]);
  if (!product) notFound();
  return (
    <div>
      <h1 className="text-3xl font-black mb-6">Editar producto</h1>
      <ProductForm
        categories={categories.map((c: { id: string; name: string }) => ({ id: c.id, name: c.name }))}
        initial={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          shortDesc: product.shortDesc || "",
          price: product.price,
          compareAt: product.compareAt,
          sku: product.sku || "",
          stock: product.stock,
          weightGr: product.weightGr,
          active: product.active,
          featured: product.featured,
          brand: product.brand || "",
          flavor: product.flavor || "",
          servings: product.servings,
          categoryId: product.categoryId || "",
          images: product.images.map((i: { url: string; alt: string | null }) => ({ url: i.url, alt: i.alt || "" })),
        }}
      />
    </div>
  );
}
