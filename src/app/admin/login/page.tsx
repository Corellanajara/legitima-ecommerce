import { redirect } from "next/navigation";
import { login, requireAdmin } from "@/lib/auth";

async function loginAction(formData: FormData) {
  "use server";
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  const user = await login(email, password);
  if (!user) {
    redirect("/admin/login?error=1");
  }
  redirect("/admin");
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const u = await requireAdmin();
  if (u) redirect("/admin");
  const { error } = await searchParams;
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-background">
      <div className="card p-8 w-full max-w-md">
        <div className="text-center mb-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="LEGÍTIMA" className="h-10 w-auto mx-auto mb-4" />
          <h1 className="text-2xl font-black">Panel Admin</h1>
          <p className="text-sm text-zinc-500">Acceso al administrador</p>
        </div>
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-400">
            Credenciales incorrectas
          </div>
        )}
        <form action={loginAction} className="space-y-4">
          <label className="block">
            <span className="text-xs text-zinc-400 mb-1 block">Email</span>
            <input className="input" name="email" type="email" required />
          </label>
          <label className="block">
            <span className="text-xs text-zinc-400 mb-1 block">Contraseña</span>
            <input className="input" name="password" type="password" required />
          </label>
          <button type="submit" className="btn-primary w-full">Ingresar</button>
        </form>
        <p className="text-xs text-zinc-500 text-center mt-6">
          Default seed: <code className="text-accent">admin@legitima.cl</code> / <code className="text-accent">admin123</code>
        </p>
      </div>
    </div>
  );
}
