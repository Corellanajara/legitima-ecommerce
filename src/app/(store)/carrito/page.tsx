"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCart, useCartHydrated } from "@/lib/cart";
import { formatCLP } from "@/lib/utils";

export default function CartPage() {
  const hydrated = useCartHydrated();
  const items = useCart((s) => s.items);
  const subtotal = useCart((s) => s.subtotal());
  const setQty = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);

  if (!hydrated) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="text-4xl font-black mb-8">Tu carrito</h1>
        <div className="card p-8 text-center text-zinc-500 text-sm">Cargando carrito…</div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <ShoppingBag className="w-16 h-16 mx-auto text-zinc-700 mb-4" />
        <h1 className="text-3xl font-black mb-2">Tu carrito está vacío</h1>
        <p className="text-zinc-400 mb-6">Agrega productos para comenzar tu pedido.</p>
        <Link href="/tienda" className="btn-primary">
          Ver productos
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="text-4xl font-black mb-8">Tu carrito</h1>
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-3">
          {items.map((item) => (
            <div
              key={item.productId}
              className="card p-4 flex items-center gap-4"
            >
              <div className="w-20 h-20 relative bg-muted rounded-lg overflow-hidden shrink-0">
                {item.image ? (
                  <Image src={item.image} alt={item.name} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-zinc-700 font-black">L</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <Link
                  href={`/producto/${item.slug}`}
                  className="font-bold hover:text-accent line-clamp-2"
                >
                  {item.name}
                </Link>
                <div className="text-accent font-bold mt-1">{formatCLP(item.price)}</div>
              </div>
              <div className="flex items-center border border-border rounded-lg overflow-hidden">
                <button
                  onClick={() => setQty(item.productId, item.quantity - 1)}
                  className="px-2 py-2 hover:bg-muted"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="px-3 py-2 text-sm font-bold min-w-[2.5rem] text-center">
                  {item.quantity}
                </span>
                <button
                  onClick={() => setQty(item.productId, item.quantity + 1)}
                  className="px-2 py-2 hover:bg-muted"
                  disabled={item.quantity >= item.maxStock}
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
              <button
                onClick={() => remove(item.productId)}
                className="p-2 text-zinc-500 hover:text-red-500"
                aria-label="Eliminar"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
        <aside>
          <div className="card p-6 sticky top-24">
            <h2 className="font-black text-lg mb-4">Resumen</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-400">Subtotal</span>
                <span>{formatCLP(subtotal)}</span>
              </div>
              <div className="flex justify-between text-zinc-500 text-xs">
                <span>Envío</span>
                <span>Se calcula en checkout</span>
              </div>
            </div>
            <div className="border-t border-border my-4" />
            <div className="flex justify-between font-black text-lg">
              <span>Total</span>
              <span className="text-accent">{formatCLP(subtotal)}</span>
            </div>
            <Link href="/checkout" className="btn-primary w-full mt-6">
              Ir a pagar
            </Link>
            <Link href="/tienda" className="btn-ghost w-full mt-3">
              Seguir comprando
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
