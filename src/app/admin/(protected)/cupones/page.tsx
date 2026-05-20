import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { formatCLP } from "@/lib/utils";
import { CouponRow } from "./CouponRow";

export const dynamic = "force-dynamic";

async function createCoupon(formData: FormData) {
  "use server";
  const code = String(formData.get("code") || "").toUpperCase().trim();
  const type = String(formData.get("type") || "percent");
  const value = parseInt(String(formData.get("value") || "0"), 10);
  const minTotal = parseInt(String(formData.get("minTotal") || "0"), 10) || null;
  if (!code) return;
  await db.coupon.create({ data: { code, type, value, minTotal } });
  revalidatePath("/admin/cupones");
}

export default async function CouponsPage() {
  const coupons = await db.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div>
      <h1 className="text-3xl font-black mb-6">Cupones</h1>

      <form action={createCoupon} className="card p-4 mb-6 grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Código</label>
          <input className="input" name="code" required placeholder="VERANO10" />
        </div>
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Tipo</label>
          <select className="input" name="type">
            <option value="percent">% Descuento</option>
            <option value="fixed">$ Fijo</option>
            <option value="free_shipping">Envío gratis</option>
          </select>
        </div>
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Valor</label>
          <input type="number" className="input" name="value" defaultValue={10} />
        </div>
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Mínimo</label>
          <input type="number" className="input" name="minTotal" placeholder="0" />
        </div>
        <button type="submit" className="btn-primary">Crear</button>
      </form>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted text-xs uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="text-left px-4 py-3">Código</th>
              <th className="text-left px-4 py-3">Tipo</th>
              <th className="text-right px-4 py-3">Valor</th>
              <th className="text-right px-4 py-3">Mínimo</th>
              <th className="text-right px-4 py-3">Usos</th>
              <th className="text-center px-4 py-3">Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <CouponRow
                key={c.id}
                coupon={{
                  id: c.id,
                  code: c.code,
                  type: c.type,
                  value: c.value,
                  minTotal: c.minTotal,
                  uses: c.uses,
                  active: c.active,
                  valueLabel: c.type === "percent" ? `${c.value}%` : c.type === "fixed" ? formatCLP(c.value) : "—",
                }}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
