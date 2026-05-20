import Link from "next/link";
import Image from "next/image";
import { formatCLP } from "@/lib/utils";

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  brand?: string | null;
  price: number;
  compareAt?: number | null;
  stock: number;
  featured?: boolean;
  images: { url: string; alt?: string | null }[];
};

export function ProductCard({ product }: { product: ProductCardData }) {
  const img = product.images[0]?.url;
  const out = product.stock <= 0;
  const discount = product.compareAt && product.compareAt > product.price
    ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100)
    : 0;

  return (
    <Link href={`/producto/${product.slug}`} className="group block">
      <div className="card overflow-hidden relative aspect-square">
        {img ? (
          <Image
            src={img}
            alt={product.images[0]?.alt || product.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-zinc-900 to-black flex items-center justify-center text-zinc-700 text-4xl font-black">
            L
          </div>
        )}
        {discount > 0 && (
          <span className="absolute top-3 left-3 badge bg-accent text-black">-{discount}%</span>
        )}
        {product.featured && (
          <span className="absolute top-3 right-3 badge bg-white text-black">Destacado</span>
        )}
        {out && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
            <span className="badge bg-red-500 text-white">Agotado</span>
          </div>
        )}
      </div>
      <div className="pt-3 pb-1">
        {product.brand && (
          <div className="text-[10px] uppercase tracking-widest text-zinc-500">{product.brand}</div>
        )}
        <h3 className="font-bold text-sm mt-0.5 group-hover:text-accent transition-colors line-clamp-2">
          {product.name}
        </h3>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="font-black text-accent">{formatCLP(product.price)}</span>
          {product.compareAt && product.compareAt > product.price && (
            <span className="text-xs text-zinc-500 line-through">
              {formatCLP(product.compareAt)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
