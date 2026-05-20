import { redirect } from "next/navigation";
import Link from "next/link";
import { requireAdmin, logout } from "@/lib/auth";
import { LayoutDashboard, Package, Tags, ShoppingBag, Users, Ticket, Truck, Settings, LogOut } from "lucide-react";

async function logoutAction() {
  "use server";
  await logout();
  redirect("/admin/login");
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  if (!user) redirect("/admin/login");

  const nav = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/productos", label: "Productos", icon: Package },
    { href: "/admin/categorias", label: "Categorías", icon: Tags },
    { href: "/admin/pedidos", label: "Pedidos", icon: ShoppingBag },
    { href: "/admin/clientes", label: "Clientes", icon: Users },
    { href: "/admin/cupones", label: "Cupones", icon: Ticket },
    { href: "/admin/envios", label: "Envíos", icon: Truck },
    { href: "/admin/ajustes", label: "Ajustes", icon: Settings },
  ];

  return (
    <div className="min-h-screen flex bg-background">
      <aside className="w-64 border-r border-border bg-card flex flex-col">
        <div className="p-4 border-b border-border">
          <Link href="/admin" className="flex items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="LEGÍTIMA" className="h-7 w-auto" />
          </Link>
          <div className="text-xs text-zinc-500 mt-1">Admin Panel</div>
        </div>
        <nav className="flex-1 p-2 space-y-1">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-zinc-300 hover:bg-muted hover:text-accent transition-colors"
            >
              <n.icon className="w-4 h-4" />
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-border">
          <div className="text-xs text-zinc-500 mb-1">{user.email}</div>
          <form action={logoutAction}>
            <button type="submit" className="text-xs text-zinc-400 hover:text-accent flex items-center gap-1">
              <LogOut className="w-3 h-3" /> Cerrar sesión
            </button>
          </form>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <div className="p-8 max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
