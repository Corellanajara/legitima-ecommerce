import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function MockPayPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; order?: string }>;
}) {
  const { token, order } = await searchParams;
  if (!token || !order) redirect("/");

  return (
    <div className="max-w-md mx-auto px-4 py-24">
      <div className="card p-8 text-center">
        <div className="text-xs uppercase tracking-widest text-accent mb-2">Modo simulación</div>
        <h1 className="text-2xl font-black mb-2">Pago Flow (mock)</h1>
        <p className="text-zinc-400 text-sm mb-6">
          Estás en modo de prueba (FLOW_MOCK=true). En producción esta pantalla la muestra Flow.
        </p>
        <p className="text-xs text-zinc-500 mb-6">
          Selecciona el resultado para simular la respuesta de la pasarela.
        </p>
        <form action={`/api/flow/mock-confirm`} method="POST">
          <input type="hidden" name="token" value={token} />
          <input type="hidden" name="orderId" value={order} />
          <input type="hidden" name="result" value="success" />
          <button type="submit" className="btn-primary w-full mb-2">
            Simular pago exitoso
          </button>
        </form>
        <form action={`/api/flow/mock-confirm`} method="POST">
          <input type="hidden" name="token" value={token} />
          <input type="hidden" name="orderId" value={order} />
          <input type="hidden" name="result" value="failed" />
          <button type="submit" className="btn-ghost w-full">
            Simular pago fallido
          </button>
        </form>
      </div>
    </div>
  );
}
