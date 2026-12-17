import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, CreditCard, LockKeyhole, ShieldCheck } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getOrder } from "@/lib/data";
import { demoPayAction } from "@/app/actions/bookings";
import { euro } from "@/lib/format";
import { getT } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("Pago de prueba") };
}

export default async function DemoPaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { locale, t } = await getT();
  const params = await searchParams;
  const user = await requireUser(`/pago/demo?order=${params.order ?? ""}`);
  const notFound = `/precios?error=${encodeURIComponent(t("Pedido no encontrado"))}`;
  if (!params.order) redirect(notFound);

  const order = await getOrder(params.order);
  if (!order || order.userId !== user.id) {
    redirect(notFound);
  }
  if (order.status === "paid") {
    redirect(`/pago/exito?order=${order.id}`);
  }

  return (
    <div className="pay-page">
      <header className="pay-top">
        <Link href="/app" className="back-link">
          <ArrowLeft size={15} /> {t("Volver al panel")}
        </Link>
        <span className="badge badge-pending">{t("Modo demo · no se cobra")}</span>
      </header>

      <main className="pay-card">
        <div className="pay-card-head">
          <span className="pay-logo" aria-hidden="true">
            <img src="/aquiles-logo.png" alt="" width={46} height={43} />
          </span>
          <div>
            <p className="eyebrow">{t("Aquiles · pasarela simulada")}</p>
            <h1>{t("Confirma el pago de prueba.")}</h1>
          </div>
        </div>

        <div className="pay-summary">
          <div>
            <span>{t("Concepto")}</span>
            <strong>
              {order.kind === "pro" ? t("Aquiles Pro · 30 días") : t("Sesión con entrenador certificado")}
            </strong>
          </div>
          <div>
            <span>{t("Cuenta")}</span>
            <strong>{user.email}</strong>
          </div>
          <div>
            <span>{t("Importe")}</span>
            <strong className="pay-amount">{euro(order.amountCents, locale)}</strong>
          </div>
        </div>

        <div className="pay-mock-card">
          <div className="pay-mock-head">
            <CreditCard size={18} />
            <span>{t("Tarjeta de prueba")}</span>
            <span className="pay-mock-brand">AQUILES PAY</span>
          </div>
          <div className="pay-mock-number">4242 4242 4242 4242</div>
          <div className="pay-mock-meta">
            <span>12 / 30</span>
            <span>CVC 123</span>
            <span>{t("Titular de prueba")}</span>
          </div>
          <span className="pay-mock-chip" aria-hidden="true" />
        </div>

        <p className="pay-disclaimer">
          {t(
            "Esta pantalla sustituye a Stripe cuando no hay claves configuradas. No se envía ningún dato de tarjeta ni se realiza ningún cargo. Al confirmar, el pedido se marca como pagado y la reserva o el Pro quedan activos.",
          )}
        </p>

        <form action={demoPayAction}>
          <input type="hidden" name="orderId" value={order.id} />
          <button type="submit" className="btn btn-primary btn-lg btn-block">
            <LockKeyhole size={16} /> {t("Confirmar pago de prueba")}
          </button>
        </form>

        <div className="pay-trust">
          <span>
            <ShieldCheck size={14} /> {t("Entorno local")}
          </span>
          <span>
            <LockKeyhole size={14} /> {t("Sin datos de tarjeta reales")}
          </span>
        </div>

        <Link href="/app/suscripcion" className="pay-cancel">
          {t("Cancelar y volver")}
        </Link>
      </main>
    </div>
  );
}
