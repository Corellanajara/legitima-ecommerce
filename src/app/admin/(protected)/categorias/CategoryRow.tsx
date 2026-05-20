"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type Cat = { id: string; name: string; slug: string; active: boolean; _count: { products: number } };

export function CategoryRow({ category }: { category: Cat }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(category.name);
  const [pending, start] = useTransition();
  const router = useRouter();

  function save() {
    start(async () => {
      const res = await fetch(`/api/admin/categories/${category.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, active: category.active }),
      });
      if (!res.ok) {
        toast.error("Error");
        return;
      }
      toast.success("Guardado");
      setEditing(false);
      router.refresh();
    });
  }

  function toggleActive() {
    start(async () => {
      await fetch(`/api/admin/categories/${category.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !category.active }),
      });
      router.refresh();
    });
  }

  function destroy() {
    if (!confirm("¿Eliminar categoría?")) return;
    start(async () => {
      const res = await fetch(`/api/admin/categories/${category.id}`, { method: "DELETE" });
      if (!res.ok) {
        toast.error("Error al eliminar");
        return;
      }
      router.refresh();
    });
  }

  return (
    <tr className="border-t border-border">
      <td className="px-4 py-3">
        {editing ? (
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
        ) : (
          <span className="font-bold">{category.name}</span>
        )}
      </td>
      <td className="px-4 py-3 text-zinc-500 text-xs">{category.slug}</td>
      <td className="px-4 py-3 text-right">{category._count.products}</td>
      <td className="px-4 py-3 text-center">
        <button onClick={toggleActive} disabled={pending} className={`badge ${category.active ? "bg-accent/20 text-accent" : "bg-zinc-500/20 text-zinc-400"}`}>
          {category.active ? "Activa" : "Oculta"}
        </button>
      </td>
      <td className="px-4 py-3 text-right space-x-2">
        {editing ? (
          <>
            <button onClick={save} disabled={pending} className="text-accent text-xs hover:underline">Guardar</button>
            <button onClick={() => { setEditing(false); setName(category.name); }} className="text-zinc-500 text-xs hover:text-white">Cancelar</button>
          </>
        ) : (
          <>
            <button onClick={() => setEditing(true)} className="text-xs text-zinc-400 hover:text-accent">Editar</button>
            <button onClick={destroy} disabled={pending} className="text-xs text-zinc-400 hover:text-red-500">Eliminar</button>
          </>
        )}
      </td>
    </tr>
  );
}
