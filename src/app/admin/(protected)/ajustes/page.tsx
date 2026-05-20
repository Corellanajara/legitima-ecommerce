import { revalidatePath } from "next/cache";
import { getSettings, setSetting } from "@/lib/settings";
import { Store, Sparkles, Phone, Save, AtSign, Mail, MessageCircle, Tag, Truck } from "lucide-react";

export const dynamic = "force-dynamic";

async function saveSettings(formData: FormData) {
  "use server";
  const keys = [
    "storeName",
    "tagline",
    "heroTitle",
    "heroSubtitle",
    "heroCta",
    "freeShippingNote",
    "whatsapp",
    "instagram",
    "email",
  ];
  for (const k of keys) {
    const v = formData.get(k);
    if (typeof v === "string") await setSetting(k, v);
  }
  revalidatePath("/", "layout");
  revalidatePath("/admin/ajustes");
}

export default async function SettingsPage() {
  const s = await getSettings();
  return (
    <div className="max-w-5xl">
      <header className="mb-8">
        <h1 className="text-3xl font-black tracking-tight">Ajustes de la tienda</h1>
        <p className="text-sm text-zinc-500 mt-1">
          Personaliza la identidad, el home y los datos de contacto que se muestran al cliente.
        </p>
      </header>

      <form action={saveSettings} className="space-y-6">
        {/* Preview card */}
        <div className="card p-6 bg-gradient-to-br from-accent/5 to-transparent border-accent/20">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-accent" />
            <span className="text-xs uppercase tracking-wider text-accent font-semibold">Vista previa</span>
          </div>
          <div className="text-4xl md:text-5xl font-black leading-tight neon-text">{s.heroTitle}</div>
          <p className="text-zinc-400 mt-3 max-w-2xl">{s.heroSubtitle}</p>
          <div className="flex flex-wrap items-center gap-3 mt-5">
            <span className="btn-primary pointer-events-none">{s.heroCta}</span>
            <span className="badge bg-accent/10 text-accent border border-accent/30">
              <Truck className="w-3 h-3 mr-1" /> {s.freeShippingNote}
            </span>
          </div>
        </div>

        <Section icon={<Store className="w-4 h-4" />} title="Identidad" subtitle="Cómo se llama y se describe la tienda.">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Nombre de la tienda" name="storeName" value={s.storeName} placeholder="LEGÍTIMA" />
            <Field label="Tagline" name="tagline" value={s.tagline} placeholder="Suplementos deportivos premium" />
          </div>
        </Section>

        <Section icon={<Sparkles className="w-4 h-4" />} title="Home — Hero" subtitle="Lo primero que ve un visitante en la portada.">
          <Field label="Título principal" name="heroTitle" value={s.heroTitle} placeholder="RENDIMIENTO LEGÍTIMO" />
          <Field label="Subtítulo" name="heroSubtitle" value={s.heroSubtitle} textarea />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Texto del botón CTA" name="heroCta" value={s.heroCta} placeholder="Ver productos" />
            <Field
              label="Mensaje de envío gratis"
              name="freeShippingNote"
              value={s.freeShippingNote}
              icon={<Tag className="w-4 h-4 text-zinc-500" />}
            />
          </div>
        </Section>

        <Section icon={<Phone className="w-4 h-4" />} title="Contacto" subtitle="Canales de atención al cliente.">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field
              label="WhatsApp"
              name="whatsapp"
              value={s.whatsapp}
              placeholder="+56912345678"
              icon={<MessageCircle className="w-4 h-4 text-green-500" />}
              hint="Incluye el código país (+56)."
            />
            <Field
              label="Instagram"
              name="instagram"
              value={s.instagram}
              placeholder="legitimasport"
              icon={<AtSign className="w-4 h-4 text-pink-500" />}
              hint="Sin el @."
            />
            <Field
              label="Email"
              name="email"
              value={s.email}
              placeholder="contacto@legitima.cl"
              icon={<Mail className="w-4 h-4 text-blue-400" />}
            />
          </div>
        </Section>

        <div className="sticky bottom-4 z-10 flex justify-end">
          <button type="submit" className="btn-primary shadow-lg shadow-accent/20">
            <Save className="w-4 h-4" /> Guardar cambios
          </button>
        </div>
      </form>
    </div>
  );
}

function Section({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="card p-6 space-y-4">
      <div className="flex items-start gap-3 pb-2 border-b border-border">
        <div className="w-8 h-8 rounded-lg bg-accent/10 text-accent flex items-center justify-center shrink-0">
          {icon}
        </div>
        <div>
          <h2 className="font-black text-lg leading-none">{title}</h2>
          {subtitle && <p className="text-xs text-zinc-500 mt-1">{subtitle}</p>}
        </div>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  name,
  value,
  textarea,
  placeholder,
  icon,
  hint,
}: {
  label: string;
  name: string;
  value: string;
  textarea?: boolean;
  placeholder?: string;
  icon?: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs text-zinc-400 mb-1.5 block font-medium">{label}</span>
      <div className="relative">
        {icon && !textarea && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">{icon}</span>
        )}
        {textarea ? (
          <textarea name={name} defaultValue={value} placeholder={placeholder} className="input min-h-[88px] resize-y" />
        ) : (
          <input
            name={name}
            defaultValue={value}
            placeholder={placeholder}
            className={`input ${icon ? "pl-10" : ""}`}
          />
        )}
      </div>
      {hint && <span className="text-[11px] text-zinc-600 mt-1 block">{hint}</span>}
    </label>
  );
}
