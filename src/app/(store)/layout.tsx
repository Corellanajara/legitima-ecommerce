import { Header } from "@/components/store/Header";
import { Footer } from "@/components/store/Footer";
import { getSettings } from "@/lib/settings";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <Header storeName={settings.storeName} />
      <main className="flex-1">{children}</main>
      <Footer
        storeName={settings.storeName}
        instagram={settings.instagram}
        whatsapp={settings.whatsapp}
        email={settings.email}
      />
    </>
  );
}
