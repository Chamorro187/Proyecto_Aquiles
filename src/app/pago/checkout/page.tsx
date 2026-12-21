import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getBooking, getOrder, getTrainer } from "@/lib/data";
import { PaymentMethods } from "@/components/payment-methods";
import { dateTime, euro } from "@/lib/format";
import { getT } from "@/lib/i18n";
import { isDemoMode, stripeEnabled } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("Pago seguro") };
}

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; error?: string }>;
}) {
  const { locale, t } = await getT();
  const params = await searchParams;
  const orderId = params.order ?? "";
  const user = await requireUser(`/pago/checkout?order=${encodeURIComponent(orderId)}`);
  const notFound = `/precios?error=${encodeURIComponent(t("Pedido no encontrado"))}`;
  if (!orderId) redirect(notFound);

  const order = await getOrder(orderId);
  if (!order || order.userId !== user.id) redirect(notFound);
  if (order.status === "paid") redirect(`/pago/exito?order=${order.id}`);

  const booking =
    order.kind === "booking" && order.bookingId ? await getBooking(order.bookingId) : null;
  const trainer = booking ? await getTrainer(booking.trainerId) : null;
  const stripe = !isDemoMode() && stripeEnabled();
  const concept =
    order.kind === "pro" ? t("Aquiles Pro · 30 días") : t("Sesión con entrenador certificado");
  const errorMessage =
    params.error === "metodo"
      ? t("Stripe no tiene activado ese método en esta cuenta. Prueba con tarjeta o inténtalo de nuevo.")
      : params.error;
  const backHref = order.kind === "pro" ? "/app/suscripcion" : "/app/reservas";
  const amountLabel = euro(order.amountCents, locale);

  const summary = (
    <>
      <div className="pay-order-head">
        <p className="eyebrow">{t("Resumen del pedido")}</p>
        <h2>{t("Tu pedido")}</h2>
      </div>
      <div className="pay-order-lines">
        <div>
          <span>{t("Concepto")}</span>
          <strong>{concept}</strong>
        </div>
        {trainer && (
          <div>
            <span>{t("Entrenador")}</span>
            <strong>{trainer.displayName}</strong>
          </div>
        )}
        {booking && (
          <div>
            <span>{t("Fecha de la sesión")}</span>
            <strong>{dateTime(booking.scheduledAt, locale)}</strong>
          </div>
        )}
        <div>
          <span>{t("Cuenta")}</span>
          <strong>{user.email}</strong>
        </div>
      </div>
      <div className="pay-order-total">
        <span>{t("Total")}</span>
        <strong>{amountLabel}</strong>
      </div>
      <p className="pay-order-vat">{t("IVA incluido. Sin cargos ocultos.")}</p>
    </>
  );

  return (
    <div className="pay-page pay-page-wide">
      <header className="pay-top pay-top-wide">
        <Link href={backHref} className="back-link">
          <ArrowLeft size={15} />{" "}
          {order.kind === "pro" ? t("Volver a suscripción") : t("Volver a reservas")}
        </Link>
        <span className={stripe ? "badge badge-verified" : "badge badge-pending"}>
          {stripe ? (
            <>
              <ShieldCheck size={12} /> {t("Pago seguro con Stripe")}
            </>
          ) : (
            t("Modo demo · no se cobra")
          )}
        </span>
      </header>

      <div className="pay-heading">
        <p className="eyebrow">{t("Checkout")}</p>
        <h1>{t("Elige cómo quieres pagar.")}</h1>
        <p>
          {t(
            "Selecciona tu método, revisa el resumen y confirma. El pedido queda guardado en tu cuenta.",
          )}
        </p>
      </div>

      {errorMessage && <div className="form-error pay-error">{errorMessage}</div>}

      <PaymentMethods
        orderId={order.id}
        amountLabel={amountLabel}
        stripe={stripe}
        summary={summary}
      />
    </div>
  );
}
