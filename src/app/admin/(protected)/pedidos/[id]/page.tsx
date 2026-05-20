import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { formatCLP } from "@/lib/utils";
import { ArrowLeft, Package } from "lucide-react";

export const dynamic = "force-dynamic";

const STATUSES = ["pending", "paid", "processing", "shipped", "delivered", "cancelled"];

async function updateStatus(formData: FormData) {
  "use server";
  const id = String(formData.get("id"));
  const status = String(formData.get("status"));
  await db.order.update({ where: { id }, data: { status } });
  revalidatePath(`/admin/pedidos/${id}`);
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await db.order.findUnique({
    where: { id },
    include: {
      items: { include: { product: { select: { slug: true, stock: true } } } },
      shippingZone: true,
    },
  });
  if (!order) notFound();

  const itemsCount = order.items.reduce(
    (n: number, it: { quantity: number }) => n + it.quantity,
    0,
  );

  return (
    <div>
      <Link href="/admin/pedidos" className="text-sm text-zinc-400 hover:text-accent flex items-center gap-1 mb-4">
        <ArrowLeft className="w-4 h-4" /> Volver a pedidos
      </Link>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-black">Pedido #{order.number}</h1>
          <p className="text-zinc-500 text-sm">{new Date(order.createdAt).toLocaleString("es-CL")}</p>
        </div>
        <form action={updateStatus} className="flex items-center gap-2">
          <input type="hidden" name="id" value={order.id} />
          <select name="status" defaultValue={order.status} className="input">
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <button type="submit" className="btn-primary">Actualizar</button>
        </form>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-black flex items-center gap-2">
                <Package className="w-4 h-4 text-accent" /> Productos
              </h2>
              <span className="text-xs text-zinc-500">
                {order.items.length} {order.items.length === 1 ? "ítem" : "ítems"} · {itemsCount}{" "}
                {itemsCount === 1 ? "unidad" : "unidades"}
              </span>
            </div>

            <ul className="divide-y divide-border">
              {order.items.map(
                (it: {
                  id: string;
                  productId: string;
                  name: string;
                  quantity: number;
                  price: number;
                  image: string | null;
                  product: { slug: string; stock: number } | null;
                }) => (
                  <li key={it.id} className="flex items-center gap-4 py-3">
                    <div className="w-16 h-16 relative bg-muted rounded-lg overflow-hidden shrink-0 border border-border">
                      {it.image ? (
                        <Image src={it.image} alt={it.name} fill className="object-cover" sizes="64px" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-zinc-700 font-black">
                          L
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      {it.product?.slug ? (
                        <Link
                          href={`/producto/${it.product.slug}`}
                          target="_blank"
                          className="font-bold hover:text-accent line-clamp-2"
                        >
                          {it.name}
                        </Link>
                      ) : (
                        <span className="font-bold line-clamp-2 text-zinc-400">{it.name} (eliminado)</span>
                      )}
                      <div className="text-xs text-zinc-500 mt-0.5">
                        {formatCLP(it.price)} c/u
                        {it.product && (
                          <span className="ml-2">· Stock actual: {it.product.stock}</span>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs text-zinc-500">× {it.quantity}</div>
                      <div className="font-bold">{formatCLP(it.price * it.quantity)}</div>
                    </div>
                  </li>
                ),
              )}
            </ul>

            <div className="border-t border-border mt-4 pt-4 space-y-1 text-sm">
              <Row label="Subtotal" value={formatCLP(order.subtotal)} />
              <Row label="Envío" value={order.shippingCost === 0 ? "GRATIS" : formatCLP(order.shippingCost)} />
              {order.discount > 0 && <Row label={`Descuento ${order.couponCode ? `(${order.couponCode})` : ""}`} value={`-${formatCLP(order.discount)}`} />}
              <Row label="Total" value={formatCLP(order.total)} bold />
            </div>
          </div>

          {order.notes && (
            <div className="card p-6">
              <h3 className="font-black mb-2">Notas del cliente</h3>
              <p className="text-sm text-zinc-400 whitespace-pre-wrap">{order.notes}</p>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="card p-6">
            <h3 className="font-black mb-3">Estado</h3>
            <div className="space-y-1 text-sm">
              <div>Pedido: <span className="badge bg-muted">{order.status}</span></div>
              <div>Pago: <span className="badge bg-muted">{order.paymentStatus}</span></div>
              {order.paidAt && <div className="text-xs text-zinc-500">Pagado el {new Date(order.paidAt).toLocaleString("es-CL")}</div>}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-black mb-3">Cliente</h3>
            <div className="text-sm space-y-1">
              <div className="font-bold">{order.firstName} {order.lastName}</div>
              <div className="text-zinc-400">{order.email}</div>
              <div className="text-zinc-400">{order.phone}</div>
              {order.rut && <div className="text-zinc-400">RUT: {order.rut}</div>}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-black mb-3">Envío</h3>
            <div className="text-sm space-y-1">
              <div>{order.shippingStreet} {order.shippingNumber} {order.shippingApt}</div>
              <div className="text-zinc-400">{order.shippingCity}, {order.shippingRegion}</div>
              {order.shippingZip && <div className="text-zinc-400">CP {order.shippingZip}</div>}
              {order.shippingZone && <div className="text-xs text-zinc-500 mt-2">Zona: {order.shippingZone.name}</div>}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-black mb-3">Pago</h3>
            <div className="text-sm space-y-1">
              <div className="text-zinc-400">Método: {order.paymentMethod}</div>
              {order.flowToken && <div className="text-xs text-zinc-500 break-all">Token: {order.flowToken}</div>}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "font-black text-lg pt-2" : "text-zinc-400"}`}>
      <span>{label}</span>
      <span className={bold ? "text-accent" : ""}>{value}</span>
    </div>
  );
}
