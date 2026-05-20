"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2, Upload, X } from "lucide-react";

export type ProductFormData = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  shortDesc: string;
  price: number;
  compareAt: number | null;
  sku: string;
  stock: number;
  weightGr: number | null;
  active: boolean;
  featured: boolean;
  brand: string;
  flavor: string;
  servings: number | null;
  categoryId: string;
  images: { url: string; alt: string }[];
};

type Cat = { id: string; name: string };

export function ProductForm({
  initial,
  categories,
}: {
  initial: ProductFormData;
  categories: Cat[];
}) {
  const [data, setData] = useState<ProductFormData>(initial);
  const [pending, start] = useTransition();
  const router = useRouter();
  const isEdit = !!initial.id;

  function update<K extends keyof ProductFormData>(k: K, v: ProductFormData[K]) {
    setData((d) => ({ ...d, [k]: v }));
  }

  async function uploadImage(file: File) {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Error al subir");
    return json.url as string;
  }

  async function onFiles(files: FileList | null) {
    if (!files) return;
    try {
      for (const f of Array.from(files)) {
        const url = await uploadImage(f);
        setData((d) => ({ ...d, images: [...d.images, { url, alt: d.name }] }));
      }
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Error subiendo imagen");
    }
  }

  function removeImage(idx: number) {
    setData((d) => ({ ...d, images: d.images.filter((_, i) => i !== idx) }));
  }

  function save() {
    start(async () => {
      const method = isEdit ? "PATCH" : "POST";
      const url = isEdit ? `/api/admin/products/${initial.id}` : "/api/admin/products";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Error al guardar");
        return;
      }
      toast.success("Producto guardado");
      router.push("/admin/productos");
      router.refresh();
    });
  }

  function destroy() {
    if (!confirm("¿Eliminar producto?")) return;
    start(async () => {
      const res = await fetch(`/api/admin/products/${initial.id}`, { method: "DELETE" });
      if (!res.ok) {
        toast.error("Error al eliminar");
        return;
      }
      toast.success("Eliminado");
      router.push("/admin/productos");
      router.refresh();
    });
  }

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        <div className="card p-6 space-y-4">
          <Field label="Nombre" required>
            <input className="input" value={data.name} onChange={(e) => update("name", e.target.value)} />
          </Field>
          <Field label="Slug (URL)">
            <input className="input" value={data.slug} onChange={(e) => update("slug", e.target.value)} placeholder="auto" />
          </Field>
          <Field label="Descripción corta">
            <input className="input" value={data.shortDesc} onChange={(e) => update("shortDesc", e.target.value)} />
          </Field>
          <Field label="Descripción">
            <textarea className="input min-h-[120px]" value={data.description} onChange={(e) => update("description", e.target.value)} />
          </Field>
        </div>

        <div className="card p-6">
          <h3 className="font-black mb-3">Imágenes</h3>
          <div className="grid grid-cols-4 gap-3">
            {data.images.map((img, i) => (
              <div key={i} className="relative aspect-square rounded-lg overflow-hidden bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt={img.alt} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute top-1 right-1 bg-black/80 rounded-full p-1 hover:bg-red-500"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            <label className="aspect-square rounded-lg border-2 border-dashed border-border hover:border-accent flex flex-col items-center justify-center cursor-pointer text-zinc-500 hover:text-accent">
              <Upload className="w-5 h-5 mb-1" />
              <span className="text-xs">Subir</span>
              <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
            </label>
          </div>
        </div>

        <div className="card p-6 grid grid-cols-2 gap-4">
          <Field label="Marca"><input className="input" value={data.brand} onChange={(e) => update("brand", e.target.value)} /></Field>
          <Field label="Sabor"><input className="input" value={data.flavor} onChange={(e) => update("flavor", e.target.value)} /></Field>
          <Field label="Porciones"><input type="number" className="input" value={data.servings ?? ""} onChange={(e) => update("servings", e.target.value ? parseInt(e.target.value) : null)} /></Field>
          <Field label="Peso (g)"><input type="number" className="input" value={data.weightGr ?? ""} onChange={(e) => update("weightGr", e.target.value ? parseInt(e.target.value) : null)} /></Field>
        </div>
      </div>

      <aside className="space-y-4">
        <div className="card p-6 space-y-4">
          <Field label="Precio (CLP)" required>
            <input type="number" className="input" value={data.price} onChange={(e) => update("price", parseInt(e.target.value) || 0)} />
          </Field>
          <Field label="Precio comparativo (tachado)">
            <input type="number" className="input" value={data.compareAt ?? ""} onChange={(e) => update("compareAt", e.target.value ? parseInt(e.target.value) : null)} />
          </Field>
          <Field label="SKU">
            <input className="input" value={data.sku} onChange={(e) => update("sku", e.target.value)} />
          </Field>
          <Field label="Stock">
            <input type="number" className="input" value={data.stock} onChange={(e) => update("stock", parseInt(e.target.value) || 0)} />
          </Field>
          <Field label="Categoría">
            <select className="input" value={data.categoryId} onChange={(e) => update("categoryId", e.target.value)}>
              <option value="">Sin categoría</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
        </div>

        <div className="card p-6 space-y-3">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={data.active} onChange={(e) => update("active", e.target.checked)} className="accent-accent" />
            Activo (visible en tienda)
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={data.featured} onChange={(e) => update("featured", e.target.checked)} className="accent-accent" />
            Destacado en home
          </label>
        </div>

        <button onClick={save} disabled={pending} className="btn-primary w-full">
          {pending ? "Guardando..." : isEdit ? "Guardar cambios" : "Crear producto"}
        </button>
        {isEdit && (
          <button onClick={destroy} disabled={pending} className="btn-ghost w-full text-red-400 hover:border-red-500 hover:text-red-500">
            <Trash2 className="w-4 h-4" /> Eliminar producto
          </button>
        )}
      </aside>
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
