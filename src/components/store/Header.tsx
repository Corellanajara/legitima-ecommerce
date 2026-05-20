"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingCart, Menu, X } from "lucide-react";
import { useCart } from "@/lib/cart";

export function Header({ storeName = "LEGÍTIMA" }: { storeName?: string }) {
  const count = useCart((s) => s.count());
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const nav = [
    { href: "/tienda", label: "Tienda" },
    { href: "/tienda?cat=proteinas", label: "Proteínas" },
    { href: "/tienda?cat=creatinas", label: "Creatinas" },
    { href: "/tienda?cat=multivitaminicos", label: "Multivitamínicos" },
  ];

  return (
    <header className="sticky top-0 z-40 bg-black/80 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center group" aria-label={storeName}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt={storeName} className="h-8 w-auto" />
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="hover:text-accent transition-colors text-zinc-300"
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/carrito"
            className="relative p-2 hover:text-accent transition-colors"
            aria-label="Carrito"
          >
            <ShoppingCart className="w-5 h-5" />
            {mounted && count > 0 && (
              <span className="absolute -top-1 -right-1 bg-accent text-black text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>
          <button
            className="md:hidden p-2"
            onClick={() => setOpen(!open)}
            aria-label="Menú"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-border px-4 py-4 space-y-3 bg-black">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              className="block text-sm text-zinc-300 hover:text-accent"
            >
              {n.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
