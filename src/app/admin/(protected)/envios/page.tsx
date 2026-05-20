import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { formatCLP, CHILE_REGIONS } from "@/lib/utils";
import { ZoneRow } from "./ZoneRow";

export const dynamic = "force-dynamic";

async function createZone(formData: FormData) {
  "use server";
  const name = String(formData.get("name") || "").trim();
  const regions = String(formData.get("regions") || "");
  const cost = parseInt(String(formData.get("cost") || "0"), 10);
  const freeOver = parseInt(String(formData.get("freeOver") || "0"), 10) || null;
  if (!name) return;
  await db.shippingZone.create({ data: { name, regions, cost, freeOver } });
  revalidatePath("/admin/envios");
}

export default async function ShippingPage() {
  const zones = await db.shippingZone.findMany({ orderBy: { order: "asc" } });
  return (
    <div>
      <h1 className="text-3xl font-black mb-2">Zonas de envío</h1>
      <p className="text-zinc-400 text-sm mb-6">Configura el costo de envío según la región.</p>

      <form action={createZone} className="card p-4 mb-6 grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Nombre</label>
          <input className="input" name="name" required placeholder="La Serena/Coquimbo" />
        </div>
        <div className="md:col-span-2">
          <label className="text-xs text-zinc-400 block mb-1">Regiones (separadas por coma)</label>
          <input className="input" name="regions" required placeholder="Coquimbo" defaultValue="Coquimbo" />
        </div>
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Costo</label>
          <input type="number" className="input" name="cost" defaultValue={0} />
        </div>
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Gratis desde</label>
          <input type="number" className="input" name="freeOver" placeholder="opcional" />
        </div>
        <button type="submit" className="btn-primary md:col-span-5">Crear zona</button>
      </form>

      <div className="text-xs text-zinc-500 mb-2">
        Regiones de Chile: {CHILE_REGIONS.join(", ")}
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted text-xs uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="text-left px-4 py-3">Zona</th>
              <th className="text-left px-4 py-3">Regiones</th>
              <th className="text-right px-4 py-3">Costo</th>
              <th className="text-right px-4 py-3">Gratis desde</th>
              <th className="text-center px-4 py-3">Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {zones.map((z) => (
              <ZoneRow key={z.id} zone={{ id: z.id, name: z.name, regions: z.regions, cost: z.cost, freeOver: z.freeOver, active: z.active, costLabel: z.cost === 0 ? "GRATIS" : formatCLP(z.cost), freeOverLabel: z.freeOver ? formatCLP(z.freeOver) : "—" }} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
