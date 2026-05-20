import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatCLP } from "@/lib/utils";
import { CheckCircle2, Clock, XCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function OrderPage({
  params,
}: {
  params: Promise<{ number: string }>;
}) {
  const { number } = await params;
  const n = parseInt(number, 10);
  if (isNaN(n)) notFound();

  const order = await db.order.findUnique({
    where: { number: n },
    include: { items: true },
  });
  if (!order) notFound();

  const status = order.paymentStatus as "paid" | "pending" | "failed" | "refunded";
  const statusInfo: Record<string, { icon: typeof CheckCircle2; color: string; label: string; desc: string }> = {
    paid: { icon: CheckCircle2, color: "text-accent", label: "Pago confirmado", desc: "¡Gracias por tu compra! Pronto preparamos tu pedido." },
    pending: { icon: Clock, color: "text-yellow-500", label: "Pago pendiente", desc: "Estamos esperando la confirmación del pago." },
    failed: { icon: XCircle, color: "text-red-500", label: "Pago fallido", desc: "Hubo un problema con tu pago. Inténtalo de nuevo o contáctanos." },
    refunded: { icon: XCircle, color: "text-zinc-500", label: "Reembolsado", desc: "Esta orden fue reembolsada." },
  };
  const info = statusInfo[status] || { icon: Clock, color: "text-zinc-400", label: status, desc: "" };

  const Icon = info.icon;

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="card p-8 text-center mb-6">
        <Icon className={`w-16 h-16 mx-auto mb-4 ${info.color}`} />
        <div className="text-xs uppercase tracking-widest text-zinc-500">Orden #{order.number}</div>
        <h1 className="text-3xl font-black mt-2">{info.label}</h1>
        <p className="text-zinc-400 mt-2">{info.desc}</p>
      </div>

      <div className="card p-6">
        <h2 className="font-black text-lg mb-4">Detalle del pedido</h2>
        <div className="space-y-3 mb-4">
          {order.items.map((it: { id: string; name: string; quantity: number; price: number }) => (
            <div key={it.id} className="flex justify-between text-sm">
              <span>{it.name} × {it.quantity}</span>
              <span>{formatCLP(it.price * it.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-border pt-4 space-y-1 text-sm">
          <Row label="Subtotal" value={formatCLP(order.subtotal)} />
          <Row label="Envío" value={order.shippingCost === 0 ? "GRATIS" : formatCLP(order.shippingCost)} />
          {order.discount > 0 && <Row label="Descuento" value={`-${formatCLP(order.discount)}`} />}
          <Row label="Total" value={formatCLP(order.total)} bold />
        </div>
        <div className="border-t border-border my-6" />
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-xs uppercase text-zinc-500 mb-1">Cliente</div>
            <div>{order.firstName} {order.lastName}</div>
            <div className="text-zinc-400">{order.email}</div>
            <div className="text-zinc-400">{order.phone}</div>
          </div>
          <div>
            <div className="text-xs uppercase text-zinc-500 mb-1">Envío</div>
            <div>{order.shippingStreet} {order.shippingNumber} {order.shippingApt}</div>
            <div className="text-zinc-400">{order.shippingCity}, {order.shippingRegion}</div>
          </div>
        </div>
      </div>

      <div className="flex gap-3 mt-6 justify-center">
        <Link href="/tienda" className="btn-ghost">Seguir comprando</Link>
        {status === "failed" && (
          <Link href="/checkout" className="btn-primary">Reintentar pago</Link>
        )}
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
