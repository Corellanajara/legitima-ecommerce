import Link from "next/link";
import { MessageCircle, AtSign } from "lucide-react";

export function Footer({
  storeName = "LEGÍTIMA",
  instagram = "legitimasport",
  whatsapp = "+56912345678",
  email = "contacto@legitima.cl",
}: {
  storeName?: string;
  instagram?: string;
  whatsapp?: string;
  email?: string;
}) {
  return (
    <footer className="border-t border-border mt-24 bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <div className="mb-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt={storeName} className="h-9 w-auto" />
          </div>
          <p className="text-sm text-zinc-400 max-w-sm">
            Suplementos deportivos premium. Proteínas, creatinas y multivitamínicos de la más alta
            calidad. Sin filtros, sin atajos.
          </p>
        </div>
        <div>
          <h4 className="font-bold text-sm mb-3 uppercase tracking-wider">Tienda</h4>
          <ul className="space-y-2 text-sm text-zinc-400">
            <li><Link href="/tienda" className="hover:text-accent">Todos los productos</Link></li>
            <li><Link href="/tienda?cat=proteinas" className="hover:text-accent">Proteínas</Link></li>
            <li><Link href="/tienda?cat=creatinas" className="hover:text-accent">Creatinas</Link></li>
            <li><Link href="/tienda?cat=multivitaminicos" className="hover:text-accent">Multivitamínicos</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-sm mb-3 uppercase tracking-wider">Contacto</h4>
          <ul className="space-y-2 text-sm text-zinc-400">
            <li>
              <a href={`https://wa.me/${whatsapp.replace(/[^0-9]/g, "")}`} className="hover:text-accent flex items-center gap-2">
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
            </li>
            <li>
              <a href={`https://instagram.com/${instagram}`} className="hover:text-accent flex items-center gap-2">
                <AtSign className="w-4 h-4" /> @{instagram}
              </a>
            </li>
            <li className="text-xs">{email}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border px-4 py-6 text-center text-xs text-zinc-500">
        © {new Date().getFullYear()} {storeName}. Todos los derechos reservados.
      </div>
    </footer>
  );
}
