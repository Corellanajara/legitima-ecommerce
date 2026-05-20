import { db } from "@/lib/db";
import { CheckoutForm } from "./CheckoutForm";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const zones = await db.shippingZone.findMany({
    where: { active: true },
    orderBy: { order: "asc" },
  });
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="text-4xl font-black mb-8">Checkout</h1>
      <CheckoutForm
        zones={zones.map((z: { id: string; name: string; regions: string; cost: number; freeOver: number | null }) => ({
          id: z.id,
          name: z.name,
          regions: z.regions.split(",").map((r) => r.trim()),
          cost: z.cost,
          freeOver: z.freeOver,
        }))}
      />
    </div>
  );
}
