import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

/** Ruta antigua de la pasarela de prueba: ahora todo pasa por el checkout con métodos. */
export default async function LegacyDemoPaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const params = await searchParams;
  redirect(params.order ? `/pago/checkout?order=${encodeURIComponent(params.order)}` : "/precios");
}
