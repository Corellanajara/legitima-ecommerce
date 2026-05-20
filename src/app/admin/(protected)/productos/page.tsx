import Link from "next/link";
import { db } from "@/lib/db";
import { formatCLP } from "@/lib/utils";
import { Plus, Search } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProductsListPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const products = await db.product.findMany({
    where: q ? { name: { contains: q } } : {},
    include: { category: true, images: { take: 1, orderBy: { order: "asc" } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-black">Productos</h1>
          <p className="text-zinc-400 text-sm">{products.length} productos</p>
        </div>
        <Link href="/admin/productos/nuevo" className="btn-primary">
          <Plus className="w-4 h-4" /> Nuevo producto
        </Link>
      </div>

      <form className="mb-4 relative max-w-md">
        <Search className="w-4 h-4 absolute left-3 top-3.5 text-zinc-500" />
        <input name="q" defaultValue={q} placeholder="Buscar..." className="input pl-9" />
      </form>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted text-xs uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="text-left px-4 py-3">Producto</th>
              <th className="text-left px-4 py-3">Categoría</th>
              <th className="text-right px-4 py-3">Precio</th>
              <th className="text-right px-4 py-3">Stock</th>
              <th className="text-center px-4 py-3">Estado</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t border-border hover:bg-muted/50">
                <td className="px-4 py-3">
                  <Link href={`/admin/productos/${p.id}`} className="flex items-center gap-3 hover:text-accent">
                    <div className="w-10 h-10 rounded bg-muted overflow-hidden shrink-0">
                      {p.images[0] && (
                        <img src={p.images[0].url} alt="" className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div>
                      <div className="font-bold">{p.name}</div>
                      <div className="text-xs text-zinc-500">{p.sku || "—"}</div>
                    </div>
                  </Link>
                </td>
                <td className="px-4 py-3 text-zinc-400">{p.category?.name || "—"}</td>
                <td className="px-4 py-3 text-right font-bold">{formatCLP(p.price)}</td>
                <td className="px-4 py-3 text-right">
                  <span className={p.stock <= 0 ? "text-red-400" : p.stock < 5 ? "text-yellow-400" : ""}>
                    {p.stock}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`badge ${p.active ? "bg-accent/20 text-accent" : "bg-zinc-500/20 text-zinc-400"}`}>
                    {p.active ? "Activo" : "Oculto"}
                  </span>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-12 text-zinc-500">
                  Sin productos. <Link href="/admin/productos/nuevo" className="text-accent">Crear el primero</Link>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
