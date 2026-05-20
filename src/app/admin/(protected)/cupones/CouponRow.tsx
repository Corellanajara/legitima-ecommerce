"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type C = { id: string; code: string; type: string; value: number; minTotal: number | null; uses: number; active: boolean; valueLabel: string };

export function CouponRow({ coupon }: { coupon: C }) {
  const [pending, start] = useTransition();
  const router = useRouter();

  function toggle() {
    start(async () => {
      await fetch(`/api/admin/coupons/${coupon.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !coupon.active }),
      });
      router.refresh();
    });
  }

  function destroy() {
    if (!confirm("¿Eliminar cupón?")) return;
    start(async () => {
      const res = await fetch(`/api/admin/coupons/${coupon.id}`, { method: "DELETE" });
      if (!res.ok) {
        toast.error("Error");
        return;
      }
      router.refresh();
    });
  }

  return (
    <tr className="border-t border-border">
      <td className="px-4 py-3 font-mono font-bold">{coupon.code}</td>
      <td className="px-4 py-3 text-zinc-400 text-xs uppercase">{coupon.type}</td>
      <td className="px-4 py-3 text-right">{coupon.valueLabel}</td>
      <td className="px-4 py-3 text-right text-zinc-400">{coupon.minTotal || "—"}</td>
      <td className="px-4 py-3 text-right">{coupon.uses}</td>
      <td className="px-4 py-3 text-center">
        <button onClick={toggle} disabled={pending} className={`badge ${coupon.active ? "bg-accent/20 text-accent" : "bg-zinc-500/20 text-zinc-400"}`}>
          {coupon.active ? "Activo" : "Pausa"}
        </button>
      </td>
      <td className="px-4 py-3 text-right">
        <button onClick={destroy} disabled={pending} className="text-xs text-zinc-400 hover:text-red-500">Eliminar</button>
      </td>
    </tr>
  );
}
