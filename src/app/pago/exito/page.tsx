import Link from "next/link";
import { ArrowRight, BadgeCheck, Check, ReceiptText } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getOrder, markOrderPaid } from "@/lib/data";
import { isDemoMode, stripeEnabled } from "@/lib/env";
import { getStripe } from "@/lib/stripe";
import { euro } from "@/lib/format";
import { getT } from "@/lib/i18n";
import {
  buildStripeReference,
  isPaymentMethodId,
  paymentMethodFromReference,
  paymentMethodInfo,
} from "@/lib/payments";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("Pago completado") };
}

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; session_id?: string; demo?: string }>;
}) {
  const { locale, t } = await getT();
  const params = await searchParams;
  const user = await requireUser("/precios");

  let orderId = params.order ?? null;

  if (params.session_id && stripeEnabled() && !isDemoMode()) {
    try {
      const stripe = getStripe();
      const session = await stripe.checkout.sessions.retrieve(params.session_id);
      const metadataOrder = session.metadata?.order_id;
      if (metadataOrder) {
        orderId = metadataOrder;
        if (session.payment_status === "paid") {
          const paymentIntent =
            typeof session.payment_intent === "string" ? session.payment_intent : null;
          const selected = session.metadata?.payment_method;
          const reference = isPaymentMethodId(selected)
            ? buildStripeReference(selected, session.id)
            : session.id;
          await markOrderPaid(metadataOrder, reference, paymentIntent);
        }
      }
    } catch {
      // Si Stripe no responde, la página de éxito sigue mostrando el estado local.
    }
  }

  const order = orderId ? await getOrder(orderId) : null;
  const owned = order && order.userId === user.id ? order : null;
  const paid = owned?.status === "paid";
  const paidMethod = paymentMethodFromReference(owned?.stripeSessionId);

  return (
    <div className="pay-page">
      <main className="pay-card pay-success">
        <span className="success-mark" aria-hidden="true">
          <Check size={34} strokeWidth={2.4} />
        </span>

        <p className="eyebrow">{paid ? t("Pago confirmado") : t("Pedido registrado")}</p>
        <h1>{paid ? t("Hecho. Ya está activo.") : t("Pago en proceso.")}</h1>
        <p className="pay-success-text">
          {paid
            ? owned?.kind === "pro"
              ? t("Tu plan Pro está activo durante 30 días. Los análisis dejan de tener límite.")
              : t(
                  "La sesión queda reservada. El entrenador verá tu nota y tu vídeo antes de la videollamada.",
                )
            : t(
                "Si acabas de pagar con Stripe, la confirmación puede tardar unos segundos. Recarga esta página o revisa tus pedidos.",
              )}
        </p>

        {owned && (
          <div className="pay-summary success-summary">
            <div>
              <span>{t("Concepto")}</span>
              <strong>{owned.kind === "pro" ? t("Aquiles Pro · 30 días") : t("Sesión de entrenamiento")}</strong>
            </div>
            <div>
              <span>{t("Importe")}</span>
              <strong>{euro(owned.amountCents, locale)}</strong>
            </div>
            {paidMethod && (
              <div>
                <span>{t("Método de pago")}</span>
                <strong>{t(paymentMethodInfo(paidMethod).label)}</strong>
              </div>
            )}
            <div>
              <span>{t("Referencia")}</span>
              <strong className="pay-ref">{owned.stripeSessionId ?? owned.id.slice(0, 12)}</strong>
            </div>
          </div>
        )}

        <div className="success-actions">
          <Link href="/app" className="btn btn-primary btn-lg">
            {t("Ir al panel")} <ArrowRight size={16} />
          </Link>
          {owned?.kind === "booking" ? (
            <Link href="/app/reservas" className="btn btn-outline btn-lg">
              <ReceiptText size={16} /> {t("Ver reservas")}
            </Link>
          ) : (
            <Link href="/app/suscripcion" className="btn btn-outline btn-lg">
              <BadgeCheck size={16} /> {t("Ver suscripción")}
            </Link>
          )}
        </div>

        <p className="pay-success-foot">
          {params.demo === "1"
            ? t("Pago simulado en modo demo. No se ha realizado ningún cargo.")
            : t("Recibirás el justificante de Stripe en tu correo.")}
        </p>
      </main>
    </div>
  );
}
