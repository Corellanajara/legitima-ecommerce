import { db } from "@/lib/db";
import { formatCLP } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  const customers = await db.customer.findMany({
    include: {
      orders: { select: { total: true, paymentStatus: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="text-3xl font-black mb-2">Clientes</h1>
      <p className="text-zinc-400 text-sm mb-6">{customers.length} clientes</p>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted text-xs uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="text-left px-4 py-3">Cliente</th>
              <th className="text-left px-4 py-3">Email</th>
              <th className="text-left px-4 py-3">Teléfono</th>
              <th className="text-right px-4 py-3">Pedidos</th>
              <th className="text-right px-4 py-3">Total comprado</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => {
              const paidOrders = c.orders.filter((o: { paymentStatus: string }) => o.paymentStatus === "paid");
              const total = paidOrders.reduce((s: number, o: { total: number }) => s + o.total, 0);
              return (
                <tr key={c.id} className="border-t border-border hover:bg-muted/50">
                  <td className="px-4 py-3 font-bold">{c.firstName} {c.lastName}</td>
                  <td className="px-4 py-3 text-zinc-400">{c.email}</td>
                  <td className="px-4 py-3 text-zinc-400">{c.phone || "—"}</td>
                  <td className="px-4 py-3 text-right">{paidOrders.length}</td>
                  <td className="px-4 py-3 text-right font-bold text-accent">{formatCLP(total)}</td>
                </tr>
              );
            })}
            {customers.length === 0 && (
              <tr><td colSpan={5} className="text-center py-12 text-zinc-500">Aún no hay clientes.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
