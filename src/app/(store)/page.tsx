import Link from "next/link";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { ProductCard } from "@/components/store/ProductCard";
import { ArrowRight, Truck, ShieldCheck, Zap, Award } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const settings = await getSettings();
  const featured = await db.product.findMany({
    where: { active: true, featured: true },
    include: { images: { orderBy: { order: "asc" } } },
    take: 8,
    orderBy: { createdAt: "desc" },
  });
  const categories = await db.category.findMany({
    where: { active: true },
    orderBy: { order: "asc" },
    take: 4,
  });

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at top right, rgba(0,255,102,0.25), transparent 50%), radial-gradient(ellipse at bottom left, rgba(0,255,102,0.15), transparent 50%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-32 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <div className="badge bg-accent/10 text-accent border border-accent/30 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-accent mr-1.5 animate-pulse" />
              {settings.freeShippingNote}
            </div>
            <h1 className="text-5xl sm:text-7xl font-black tracking-tight leading-[0.95]">
              {settings.heroTitle.split(" ").map((w, i) => (
                <span key={i} className={i % 2 === 1 ? "text-accent" : ""}>
                  {w}{" "}
                </span>
              ))}
            </h1>
            <p className="mt-6 text-lg text-zinc-400 max-w-md">{settings.heroSubtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/tienda" className="btn-primary">
                {settings.heroCta} <ArrowRight className="w-4 h-4" />
              </Link>
              <a href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, "")}`} className="btn-ghost">
                Asesórate por WhatsApp
              </a>
            </div>
          </div>
          <div className="relative aspect-square max-w-md mx-auto">
            <div className="absolute inset-0 bg-gradient-to-br from-accent/20 to-transparent rounded-full blur-3xl" />
            <div className="relative w-full h-full flex items-center justify-center">
              <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-full border-2 border-accent/30 animate-pulse-glow flex items-center justify-center p-12">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo.png" alt="LEGÍTIMA" className="w-full h-auto" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-b border-border bg-card/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: Truck, t: "Despacho gratis", s: "La Serena y Coquimbo" },
            { icon: ShieldCheck, t: "Productos legítimos", s: "100% certificados" },
            { icon: Zap, t: "Despacho rápido", s: "24-48h hábiles" },
            { icon: Award, t: "Asesoría experta", s: "Atención personalizada" },
          ].map((f, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center text-accent shrink-0">
                <f.icon className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm">{f.t}</div>
                <div className="text-xs text-zinc-500">{f.s}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="text-xs uppercase tracking-widest text-accent mb-2">Categorías</div>
              <h2 className="text-3xl sm:text-4xl font-black">Encuentra lo que necesitas</h2>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/tienda?cat=${c.slug}`}
                className="card p-6 hover:border-accent transition-all group"
              >
                <div className="text-2xl font-black group-hover:text-accent">{c.name}</div>
                <div className="text-xs text-zinc-500 mt-1 line-clamp-2">{c.description}</div>
                <div className="mt-4 text-accent text-sm flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  Ver productos <ArrowRight className="w-3 h-3" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured */}
      {featured.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="text-xs uppercase tracking-widest text-accent mb-2">Lo más pedido</div>
              <h2 className="text-3xl sm:text-4xl font-black">Productos destacados</h2>
            </div>
            <Link href="/tienda" className="text-sm text-accent hover:underline flex items-center gap-1">
              Ver todo <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="card p-12 text-center relative overflow-hidden neon-glow">
          <div className="absolute inset-0 opacity-50 pointer-events-none"
            style={{ background: "radial-gradient(ellipse at center, rgba(0,255,102,0.15), transparent 60%)" }}
          />
          <div className="relative">
            <h3 className="text-3xl sm:text-5xl font-black mb-3">
              NO ES SUERTE. <span className="text-accent">ES CONSTANCIA.</span>
            </h3>
            <p className="text-zinc-400 max-w-xl mx-auto mb-6">
              Si vas a entrenar duro, hazlo con lo mejor. Sin atajos, sin imitaciones.
            </p>
            <Link href="/tienda" className="btn-primary">
              Comenzar ahora <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
