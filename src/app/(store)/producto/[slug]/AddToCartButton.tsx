"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart";

type Props = {
  product: {
    id: string;
    slug: string;
    name: string;
    price: number;
    image?: string;
    stock: number;
  };
};

export function AddToCartButton({ product }: Props) {
  const [qty, setQty] = useState(1);
  const add = useCart((s) => s.add);
  const router = useRouter();
  const out = product.stock <= 0;

  function handleAdd(buyNow = false) {
    try {
      add({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: qty,
        maxStock: product.stock,
      });
      toast.success(`${product.name} agregado al carrito`);
      if (buyNow) router.push("/carrito");
    } catch (err) {
      console.error("[cart] add error", err);
      toast.error("No se pudo agregar al carrito");
    }
  }

  if (out) {
    return (
      <button disabled className="btn-primary w-full">
        Sin stock
      </button>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="flex items-center border border-border rounded-lg overflow-hidden">
          <button
            onClick={() => setQty(Math.max(1, qty - 1))}
            className="px-3 py-3 hover:bg-muted"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="px-4 py-3 font-bold min-w-[3rem] text-center">{qty}</span>
          <button
            onClick={() => setQty(Math.min(product.stock, qty + 1))}
            className="px-3 py-3 hover:bg-muted"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <button onClick={() => handleAdd(false)} className="btn-primary flex-1">
          <ShoppingCart className="w-4 h-4" />
          Agregar al carrito
        </button>
      </div>
      <button onClick={() => handleAdd(true)} className="btn-ghost w-full">
        Comprar ahora
      </button>
    </div>
  );
}
