import Link from "next/link";
import { ArrowLeft, CircleAlert, RotateCcw } from "lucide-react";
import { getT } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("Pago cancelado") };
}

export default async function CancelledPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; order?: string }>;
}) {
  const { t } = await getT();
  const params = await searchParams;

  return (
    <div className="pay-page">
      <main className="pay-card pay-cancel-card">
        <span className="cancel-mark" aria-hidden="true">
          <CircleAlert size={32} strokeWidth={1.8} />
        </span>
        <p className="eyebrow">{t("Pago no completado")}</p>
        <h1>{t("No se ha cobrado nada.")}</h1>
        <p className="pay-success-text">
          {params.error ??
            t(
              "La pasarela se ha cerrado antes de confirmar el pago. El pedido sigue pendiente y puedes retomarlo desde tu cuenta.",
            )}
        </p>

        <div className="success-actions">
          <Link
            href={params.order ? `/pago/checkout?order=${encodeURIComponent(params.order)}` : "/app/reservas"}
            className="btn btn-primary btn-lg"
          >
            <RotateCcw size={16} /> {params.order ? t("Volver al pago") : t("Retomar el pago")}
          </Link>
          <Link href="/app" className="btn btn-outline btn-lg">
            <ArrowLeft size={16} /> {t("Volver al panel")}
          </Link>
        </div>

        <p className="pay-success-foot">
          {t(
            "Si el problema se repite, revisa la tarjeta o prueba otro método de pago. El importe no se reserva hasta que Stripe confirma la operación.",
          )}
        </p>
      </main>
    </div>
  );
}
