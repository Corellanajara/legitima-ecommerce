import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { slugify } from "@/lib/utils";
import { CategoryRow } from "./CategoryRow";

export const dynamic = "force-dynamic";

async function createCategory(formData: FormData) {
  "use server";
  const name = String(formData.get("name") || "").trim();
  if (!name) return;
  await db.category.create({
    data: {
      name,
      slug: slugify(name),
      description: String(formData.get("description") || "") || null,
    },
  });
  revalidatePath("/admin/categorias");
}

export default async function CategoriesPage() {
  const categories = await db.category.findMany({
    orderBy: { order: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div>
      <h1 className="text-3xl font-black mb-6">Categorías</h1>

      <form action={createCategory} className="card p-4 mb-6 flex flex-col sm:flex-row gap-3 items-end">
        <div className="flex-1 w-full">
          <label className="text-xs text-zinc-400 block mb-1">Nombre</label>
          <input className="input" name="name" required placeholder="Proteínas" />
        </div>
        <div className="flex-1 w-full">
          <label className="text-xs text-zinc-400 block mb-1">Descripción</label>
          <input className="input" name="description" placeholder="Whey, isolate, vegetal..." />
        </div>
        <button type="submit" className="btn-primary">Crear</button>
      </form>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted text-xs uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="text-left px-4 py-3">Nombre</th>
              <th className="text-left px-4 py-3">Slug</th>
              <th className="text-right px-4 py-3">Productos</th>
              <th className="text-center px-4 py-3">Estado</th>
              <th className="text-right px-4 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c: { id: string; name: string; slug: string; active: boolean; _count: { products: number } }) => (
              <CategoryRow key={c.id} category={c} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
