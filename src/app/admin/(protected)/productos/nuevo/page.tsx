import { db } from "@/lib/db";
import { ProductForm } from "../ProductForm";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const categories = await db.category.findMany({ orderBy: { order: "asc" } });
  return (
    <div>
      <h1 className="text-3xl font-black mb-6">Nuevo producto</h1>
      <ProductForm
        categories={categories.map((c: { id: string; name: string }) => ({ id: c.id, name: c.name }))}
        initial={{
          name: "",
          slug: "",
          description: "",
          shortDesc: "",
          price: 0,
          compareAt: null,
          sku: "",
          stock: 0,
          weightGr: null,
          active: true,
          featured: false,
          brand: "",
          flavor: "",
          servings: null,
          categoryId: "",
          images: [],
        }}
      />
    </div>
  );
}
