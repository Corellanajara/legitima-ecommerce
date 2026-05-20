"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

type Z = { id: string; name: string; regions: string; cost: number; freeOver: number | null; active: boolean; costLabel: string; freeOverLabel: string };

export function ZoneRow({ zone }: { zone: Z }) {
  const [pending, start] = useTransition();
  const router = useRouter();

  function toggle() {
    start(async () => {
      await fetch(`/api/admin/shipping-zones/${zone.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !zone.active }),
      });
      router.refresh();
    });
  }
  function destroy() {
    if (!confirm("¿Eliminar zona?")) return;
    start(async () => {
      await fetch(`/api/admin/shipping-zones/${zone.id}`, { method: "DELETE" });
      router.refresh();
    });
  }

  return (
    <tr className="border-t border-border">
      <td className="px-4 py-3 font-bold">{zone.name}</td>
      <td className="px-4 py-3 text-zinc-400 text-xs">{zone.regions}</td>
      <td className="px-4 py-3 text-right">{zone.costLabel}</td>
      <td className="px-4 py-3 text-right text-zinc-400">{zone.freeOverLabel}</td>
      <td className="px-4 py-3 text-center">
        <button onClick={toggle} disabled={pending} className={`badge ${zone.active ? "bg-accent/20 text-accent" : "bg-zinc-500/20 text-zinc-400"}`}>
          {zone.active ? "Activa" : "Pausa"}
        </button>
      </td>
      <td className="px-4 py-3 text-right">
        <button onClick={destroy} disabled={pending} className="text-xs text-zinc-400 hover:text-red-500">Eliminar</button>
      </td>
    </tr>
  );
}
