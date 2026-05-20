import Link from "next/link";
import { db } from "@/lib/db";
import { formatCLP } from "@/lib/utils";
import { Package, ShoppingBag, Users, TrendingUp } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [productCount, customerCount, orders, recentOrders, lowStock] = await Promise.all([
    db.product.count(),
    db.customer.count(),
    db.order.findMany({ where: { paymentStatus: "paid" }, select: { total: true } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
    db.product.findMany({ where: { active: true, stock: { lt: 5 } }, take: 5, orderBy: { stock: "asc" } }),
  ]);

  const revenue = orders.reduce((s: number, o: { total: number }) => s + o.total, 0);
  const orderCount = orders.length;

  const kpis = [
    { label: "Ventas totales", value: formatCLP(revenue), icon: TrendingUp, color: "text-accent" },
    { label: "Pedidos pagados", value: String(orderCount), icon: ShoppingBag, color: "text-blue-400" },
    { label: "Productos", value: String(productCount), icon: Package, color: "text-purple-400" },
    { label: "Clientes", value: String(customerCount), icon: Users, color: "text-orange-400" },
  ];

  return (
    <div>
      <h1 className="text-3xl font-black mb-2">Dashboard</h1>
      <p className="text-zinc-400 mb-8">Visión general de la tienda.</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {kpis.map((k) => (
          <div key={k.label} className="card p-5">
            <div className={`w-10 h-10 rounded-lg bg-muted flex items-center justify-center ${k.color} mb-3`}>
              <k.icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-black">{k.value}</div>
            <div className="text-xs text-zinc-500 mt-1">{k.label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-black text-lg">Pedidos recientes</h2>
            <Link href="/admin/pedidos" className="text-xs text-accent hover:underline">Ver todos</Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-zinc-500">Aún no hay pedidos.</p>
          ) : (
            <div className="space-y-2">
              {recentOrders.map((o: { id: string; number: number; firstName: string; lastName: string; total: number; paymentStatus: string }) => (
                <Link
                  key={o.id}
                  href={`/admin/pedidos/${o.id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                >
                  <div>
                    <div className="font-bold text-sm">#{o.number} — {o.firstName} {o.lastName}</div>
                    <div className="text-xs text-zinc-500 capitalize">{o.paymentStatus}</div>
                  </div>
                  <div className="font-bold text-accent">{formatCLP(o.total)}</div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <h2 className="font-black text-lg mb-4">Stock bajo</h2>
          {lowStock.length === 0 ? (
            <p className="text-sm text-zinc-500">Todo en orden.</p>
          ) : (
            <div className="space-y-2">
              {lowStock.map((p: { id: string; name: string; stock: number }) => (
                <Link
                  key={p.id}
                  href={`/admin/productos/${p.id}`}
                  className="flex justify-between items-center text-sm p-2 hover:bg-muted rounded-lg"
                >
                  <span className="line-clamp-1">{p.name}</span>
                  <span className={`badge ${p.stock === 0 ? "bg-red-500/20 text-red-400" : "bg-yellow-500/20 text-yellow-400"}`}>
                    {p.stock}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
