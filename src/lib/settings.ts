import { db } from "./db";

export type StoreSettings = {
  storeName: string;
  tagline: string;
  whatsapp: string;
  instagram: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCta: string;
  freeShippingNote: string;
  email: string;
};

const DEFAULTS: StoreSettings = {
  storeName: "LEGÍTIMA",
  tagline: "Suplementos deportivos premium",
  whatsapp: "+56912345678",
  instagram: "legitimasport",
  heroTitle: "RENDIMIENTO LEGÍTIMO",
  heroSubtitle: "Proteínas, creatinas y multivitamínicos de la más alta calidad. Sin filtros, sin atajos.",
  heroCta: "Ver productos",
  freeShippingNote: "Despacho GRATIS en La Serena y Coquimbo",
  email: "contacto@legitima.cl",
};

export async function getSettings(): Promise<StoreSettings> {
  const rows = await db.setting.findMany();
  const map = Object.fromEntries(rows.map((r: { key: string; value: string }) => [r.key, r.value]));
  return { ...DEFAULTS, ...map } as StoreSettings;
}

export async function setSetting(key: string, value: string) {
  return db.setting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}
