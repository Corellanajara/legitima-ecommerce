"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useCart, useCartHydrated } from "@/lib/cart";
import { formatCLP, CHILE_REGIONS } from "@/lib/utils";

type Zone = {
  id: string;
  name: string;
  regions: string[];
  cost: number;
  freeOver: number | null;
};

export function CheckoutForm({ zones }: { zones: Zone[] }) {
  const router = useRouter();
  const hydrated = useCartHydrated();
  const items = useCart((s) => s.items);
  const subtotal = useCart((s) => s.subtotal());
  const clear = useCart((s) => s.clear);

  const [form, setForm] = useState({
    email: "",
    phone: "",
    firstName: "",
    lastName: "",
    rut: "",
    street: "",
    number: "",
    apt: "",
    city: "",
    region: "Coquimbo",
    zip: "",
    notes: "",
    couponCode: "",
  });
  const [coupon, setCoupon] = useState<{ code: string; discount: number; freeShipping: boolean } | null>(null);
  const [loading, setLoading] = useState(false);

  const zone = useMemo(
    () => zones.find((z) => z.regions.includes(form.region)) || null,
    [form.region, zones],
  );
  const shipping = useMemo(() => {
    if (!zone) return 0;
    if (coupon?.freeShipping) return 0;
    if (zone.freeOver && subtotal >= zone.freeOver) return 0;
    return zone.cost;
  }, [zone, subtotal, coupon]);
  const discount = coupon?.discount || 0;
  const total = Math.max(0, subtotal + shipping - discount);

  useEffect(() => {
    if (hydrated && items.length === 0 && !loading) {
      router.replace("/carrito");
    }
  }, [hydrated, items.length, loading, router]);

  function setField<K extends keyof typeof form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function applyCoupon() {
    if (!form.couponCode) return;
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: form.couponCode, subtotal }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error || "Cupón inválido");
      setCoupon(null);
      return;
    }
    setCoupon(json);
    toast.success("Cupón aplicado");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            email: form.email,
            phone: form.phone,
            firstName: form.firstName,
            lastName: form.lastName,
            rut: form.rut,
          },
          shipping: {
            street: form.street,
            number: form.number,
            apt: form.apt,
            city: form.city,
            region: form.region,
            zip: form.zip,
            zoneId: zone?.id,
          },
          notes: form.notes,
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          couponCode: coupon?.code,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Error creando orden");
      clear();
      window.location.href = json.paymentUrl;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error desconocido";
      toast.error(msg);
      setLoading(false);
    }
  }

  if (!hydrated) {
    return <div className="card p-8 text-center text-zinc-500 text-sm">Cargando checkout…</div>;
  }
  if (items.length === 0) return null;

  return (
    <form onSubmit={submit} className="grid md:grid-cols-3 gap-8">
      <div className="md:col-span-2 space-y-6">
        <Section title="Contacto">
          <Field label="Email" required>
            <input className="input" type="email" required value={form.email} onChange={(e) => setField("email", e.target.value)} />
          </Field>
          <Field label="Teléfono" required>
            <input className="input" required value={form.phone} onChange={(e) => setField("phone", e.target.value)} placeholder="+56 9 ..." />
          </Field>
        </Section>

        <Section title="Datos personales">
          <Field label="Nombre" required>
            <input className="input" required value={form.firstName} onChange={(e) => setField("firstName", e.target.value)} />
          </Field>
          <Field label="Apellido" required>
            <input className="input" required value={form.lastName} onChange={(e) => setField("lastName", e.target.value)} />
          </Field>
          <Field label="RUT">
            <input className="input" value={form.rut} onChange={(e) => setField("rut", e.target.value)} placeholder="12.345.678-9" />
          </Field>
        </Section>

        <Section title="Dirección de envío">
          <Field label="Calle" required>
            <input className="input" required value={form.street} onChange={(e) => setField("street", e.target.value)} />
          </Field>
          <Field label="Número">
            <input className="input" value={form.number} onChange={(e) => setField("number", e.target.value)} />
          </Field>
          <Field label="Depto / casa">
            <input className="input" value={form.apt} onChange={(e) => setField("apt", e.target.value)} />
          </Field>
          <Field label="Ciudad" required>
            <input className="input" required value={form.city} onChange={(e) => setField("city", e.target.value)} />
          </Field>
          <Field label="Región" required>
            <select className="input" value={form.region} onChange={(e) => setField("region", e.target.value)}>
              {CHILE_REGIONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </Field>
          <Field label="Código postal">
            <input className="input" value={form.zip} onChange={(e) => setField("zip", e.target.value)} />
          </Field>
          <div className="col-span-2">
            <Field label="Notas / instrucciones">
              <textarea className="input min-h-[80px]" value={form.notes} onChange={(e) => setField("notes", e.target.value)} />
            </Field>
          </div>
        </Section>
      </div>

      <aside>
        <div className="card p-6 sticky top-24 space-y-4">
          <h2 className="font-black text-lg">Resumen</h2>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {items.map((i) => (
              <div key={i.productId} className="flex justify-between text-sm">
                <span className="text-zinc-400 line-clamp-1">{i.name} × {i.quantity}</span>
                <span>{formatCLP(i.price * i.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              className="input flex-1"
              placeholder="Código de cupón"
              value={form.couponCode}
              onChange={(e) => setField("couponCode", e.target.value.toUpperCase())}
            />
            <button type="button" onClick={applyCoupon} className="btn-ghost">Aplicar</button>
          </div>
          <div className="border-t border-border" />
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-zinc-400">Subtotal</span>
              <span>{formatCLP(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Envío {zone ? `(${zone.name})` : ""}</span>
              <span>{shipping === 0 ? "GRATIS" : formatCLP(shipping)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-accent">
                <span>Descuento</span>
                <span>-{formatCLP(discount)}</span>
              </div>
            )}
          </div>
          <div className="border-t border-border" />
          <div className="flex justify-between font-black text-lg">
            <span>Total</span>
            <span className="text-accent">{formatCLP(total)}</span>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "Procesando..." : "Pagar con Flow"}
          </button>
          <p className="text-xs text-zinc-500 text-center">
            Serás redirigido a Flow para completar el pago de forma segura.
          </p>
          <p className="text-[10px] text-zinc-600 text-center">
            Al pagar aceptas nuestros términos y condiciones.
          </p>
        </div>
      </aside>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card p-6">
      <h2 className="font-black text-lg mb-4">{title}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs text-zinc-400 mb-1 block">
        {label} {required && <span className="text-accent">*</span>}
      </span>
      {children}
    </label>
  );
}
