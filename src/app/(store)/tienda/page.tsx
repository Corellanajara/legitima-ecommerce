import Link from "next/link";
import { db } from "@/lib/db";
import { ProductCard } from "@/components/store/ProductCard";

export const dynamic = "force-dynamic";

export default async function TiendaPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string; q?: string }>;
}) {
  const { cat, q } = await searchParams;
  const categories = await db.category.findMany({
    where: { active: true },
    orderBy: { order: "asc" },
  });
  const activeCat = cat ? categories.find((c: { slug: string }) => c.slug === cat) : null;

  const products = await db.product.findMany({
    where: {
      active: true,
      ...(activeCat ? { categoryId: activeCat.id } : {}),
      ...(q ? { name: { contains: q } } : {}),
    },
    include: { images: { orderBy: { order: "asc" } } },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <div className="text-xs uppercase tracking-widest text-accent mb-2">Catálogo</div>
        <h1 className="text-4xl font-black">
          {activeCat ? activeCat.name : "Todos los productos"}
        </h1>
        {activeCat?.description && (
          <p className="text-zinc-400 mt-2">{activeCat.description}</p>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        <Link
          href="/tienda"
          className={`badge px-3 py-1.5 border ${!cat ? "bg-accent text-black border-accent" : "border-border text-zinc-300 hover:border-accent"}`}
        >
          Todos
        </Link>
        {categories.map((c: { id: string; slug: string; name: string }) => (
          <Link
            key={c.id}
            href={`/tienda?cat=${c.slug}`}
            className={`badge px-3 py-1.5 border ${cat === c.slug ? "bg-accent text-black border-accent" : "border-border text-zinc-300 hover:border-accent"}`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-zinc-400">No hay productos disponibles en esta categoría todavía.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
