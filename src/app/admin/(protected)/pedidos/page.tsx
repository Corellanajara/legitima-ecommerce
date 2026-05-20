import Link from "next/link";
import { db } from "@/lib/db";
import { formatCLP } from "@/lib/utils";

export const dynamic = "force-dynamic";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-500/20 text-yellow-400",
  paid: "bg-accent/20 text-accent",
  processing: "bg-blue-500/20 text-blue-400",
  shipped: "bg-purple-500/20 text-purple-400",
  delivered: "bg-emerald-500/20 text-emerald-400",
  cancelled: "bg-red-500/20 text-red-400",
  failed: "bg-red-500/20 text-red-400",
};

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const orders = await db.order.findMany({
    where: status ? { status } : {},
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { _count: { select: { items: true } } },
  });
  const filters = ["pending", "paid", "processing", "shipped", "delivered", "cancelled"];

  return (
    <div>
      <h1 className="text-3xl font-black mb-2">Pedidos</h1>
      <p className="text-zinc-400 text-sm mb-6">{orders.length} pedidos</p>

      <div className="flex flex-wrap gap-2 mb-4">
        <Link href="/admin/pedidos" className={`badge px-3 py-1.5 border ${!status ? "bg-accent text-black border-accent" : "border-border text-zinc-300"}`}>Todos</Link>
        {filters.map((s) => (
          <Link key={s} href={`/admin/pedidos?status=${s}`} className={`badge px-3 py-1.5 border ${status === s ? "bg-accent text-black border-accent" : "border-border text-zinc-300"}`}>{s}</Link>
        ))}
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted text-xs uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="text-left px-4 py-3">#</th>
              <th className="text-left px-4 py-3">Cliente</th>
              <th className="text-left px-4 py-3">Fecha</th>
              <th className="text-center px-4 py-3">Ítems</th>
              <th className="text-right px-4 py-3">Total</th>
              <th className="text-center px-4 py-3">Estado</th>
              <th className="text-center px-4 py-3">Pago</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o: { id: string; number: number; firstName: string; lastName: string; email: string; createdAt: Date; total: number; status: string; paymentStatus: string; _count: { items: number } }) => (
              <tr key={o.id} className="border-t border-border hover:bg-muted/50">
                <td className="px-4 py-3 font-bold">
                  <Link href={`/admin/pedidos/${o.id}`} className="hover:text-accent">#{o.number}</Link>
                </td>
                <td className="px-4 py-3">
                  <div>{o.firstName} {o.lastName}</div>
                  <div className="text-xs text-zinc-500">{o.email}</div>
                </td>
                <td className="px-4 py-3 text-zinc-400 text-xs">
                  {new Date(o.createdAt).toLocaleString("es-CL")}
                </td>
                <td className="px-4 py-3 text-center text-zinc-400">{o._count.items}</td>
                <td className="px-4 py-3 text-right font-bold">{formatCLP(o.total)}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`badge ${STATUS_COLORS[o.status] || "bg-zinc-500/20"}`}>{o.status}</span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`badge ${STATUS_COLORS[o.paymentStatus] || "bg-zinc-500/20"}`}>{o.paymentStatus}</span>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan={7} className="text-center py-12 text-zinc-500">Sin pedidos.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
