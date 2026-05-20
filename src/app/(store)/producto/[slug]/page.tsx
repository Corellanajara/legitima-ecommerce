import Image from "next/image";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatCLP } from "@/lib/utils";
import { AddToCartButton } from "./AddToCartButton";
import { ShieldCheck, Truck, Award } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await db.product.findUnique({
    where: { slug },
    include: { images: { orderBy: { order: "asc" } }, category: true },
  });
  if (!product || !product.active) notFound();

  const discount =
    product.compareAt && product.compareAt > product.price
      ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100)
      : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="grid md:grid-cols-2 gap-12">
        <div className="space-y-3">
          <div className="card aspect-square relative overflow-hidden">
            {product.images[0] ? (
              <Image
                src={product.images[0].url}
                alt={product.images[0].alt || product.name}
                fill
                className="object-cover"
                priority
              />
            ) : (
              <div className="w-full h-full bg-zinc-900 flex items-center justify-center text-zinc-700 text-9xl font-black">
                L
              </div>
            )}
            {discount > 0 && (
              <span className="absolute top-4 left-4 badge bg-accent text-black text-sm px-3 py-1">
                -{discount}%
              </span>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {product.images.slice(1, 6).map((img) => (
                <div key={img.id} className="card aspect-square relative overflow-hidden">
                  <Image src={img.url} alt={img.alt || ""} fill className="object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          {product.brand && (
            <div className="text-xs uppercase tracking-widest text-accent">{product.brand}</div>
          )}
          <h1 className="text-3xl sm:text-4xl font-black mt-2">{product.name}</h1>
          {product.shortDesc && (
            <p className="text-zinc-400 mt-3">{product.shortDesc}</p>
          )}

          <div className="flex items-baseline gap-3 mt-6">
            <span className="text-4xl font-black text-accent">{formatCLP(product.price)}</span>
            {product.compareAt && product.compareAt > product.price && (
              <span className="text-lg text-zinc-500 line-through">
                {formatCLP(product.compareAt)}
              </span>
            )}
          </div>

          <div className="mt-3 text-sm">
            {product.stock > 0 ? (
              <span className="text-accent">● En stock ({product.stock} disponibles)</span>
            ) : (
              <span className="text-red-500">● Agotado</span>
            )}
          </div>

          <div className="mt-8">
            <AddToCartButton
              product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                image: product.images[0]?.url,
                stock: product.stock,
              }}
            />
          </div>

          <div className="mt-8 space-y-3 text-sm">
            <div className="flex items-center gap-3">
              <Truck className="w-5 h-5 text-accent" />
              <span>Despacho gratis en La Serena y Coquimbo</span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-accent" />
              <span>Producto 100% original y certificado</span>
            </div>
            <div className="flex items-center gap-3">
              <Award className="w-5 h-5 text-accent" />
              <span>Asesoría incluida por WhatsApp</span>
            </div>
          </div>

          {(product.flavor || product.servings || product.weightGr) && (
            <div className="card p-4 mt-8 grid grid-cols-3 gap-4 text-center">
              {product.flavor && (
                <div>
                  <div className="text-xs text-zinc-500 uppercase">Sabor</div>
                  <div className="font-bold mt-1">{product.flavor}</div>
                </div>
              )}
              {product.servings && (
                <div>
                  <div className="text-xs text-zinc-500 uppercase">Porciones</div>
                  <div className="font-bold mt-1">{product.servings}</div>
                </div>
              )}
              {product.weightGr && (
                <div>
                  <div className="text-xs text-zinc-500 uppercase">Peso</div>
                  <div className="font-bold mt-1">{product.weightGr}g</div>
                </div>
              )}
            </div>
          )}

          <div className="mt-8 prose prose-invert max-w-none">
            <h3 className="text-lg font-bold mb-2">Descripción</h3>
            <p className="text-zinc-400 whitespace-pre-wrap">{product.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
