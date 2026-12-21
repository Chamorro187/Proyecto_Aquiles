import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  CreditCard,
  Infinity as InfinityIcon,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { requireUser, isPro } from "@/lib/auth";
import { getAIQuota, listUserOrders } from "@/lib/data";
import { startProAction } from "@/app/actions/bookings";
import { dateLong, euro, statusLabel } from "@/lib/format";
import { getT } from "@/lib/i18n";
import { proPriceCents } from "@/lib/env";
import { PaymentBrands } from "@/components/payment-brands";
import { paymentMethodFromReference, paymentMethodInfo } from "@/lib/payments";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("Suscripción") };
}

export default async function SubscriptionPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { locale, t } = await getT();
  const user = await requireUser("/app/suscripcion");
  const params = await searchParams;
  const [quota, orders] = await Promise.all([getAIQuota(user), listUserOrders(user.id)]);
  const pro = isPro(user);
  const price = proPriceCents();
  const proOrders = orders.filter((order) => order.kind === "pro");
  const paidTotal = orders
    .filter((order) => order.status === "paid")
    .reduce((sum, order) => sum + order.amountCents, 0);

  const renewsAt =
    user.proUntil && new Date(user.proUntil).getTime() > Date.now()
      ? new Date(user.proUntil)
      : null;
  const daysLeft = renewsAt
    ? Math.max(0, Math.ceil((renewsAt.getTime() - Date.now()) / 86_400_000))
    : 0;

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">{t("Cuenta")}</p>
          <h1>{t("Tu plan.")}</h1>
          <p className="page-sub">
            {t(
              "El plan Base incluye tres análisis al mes. Pro quita el límite y añade comparativas completas. Paga con tarjeta, imagin, Bizum, PayPal o Apple/Google Pay.",
            )}
          </p>
        </div>
      </header>

      {params.ok === "pro" && (
        <div className="form-ok">
          {t("Pago completado. El plan Pro está activo durante 30 días desde hoy.")}
        </div>
      )}
      {params.error && <div className="form-error">{params.error}</div>}

      <div className="subscription-grid">
        <section className={`plan-status${pro ? " is-pro" : ""}`}>
          <div className="plan-status-head">
            <div>
              <p className="panel-kicker">{t("Plan actual")}</p>
              <h2>{pro ? "Aquiles Pro" : "Aquiles Base"}</h2>
            </div>
            <span className={`plan-status-badge${pro ? " pro" : ""}`}>{pro ? "PRO" : "BASE"}</span>
          </div>

          <div className="plan-status-facts">
            <div>
              <span>{t("Análisis IA este mes")}</span>
              <strong>
                {quota.used}
                <small>{pro ? ` · ${t("sin límite")}` : ` ${t("de {limit}", { limit: quota.limit })}`}</small>
              </strong>
            </div>
            <div>
              <span>{t("Renovación")}</span>
              <strong>{renewsAt ? dateLong(renewsAt.toISOString(), locale) : "—"}</strong>
            </div>
            <div>
              <span>{t("Días restantes")}</span>
              <strong>{pro ? daysLeft : "—"}</strong>
            </div>
          </div>

          {pro ? (
            <div className="pro-active-note">
              <BadgeCheck size={18} />
              <p>
                {t(
                  "Pro activo. Los análisis son ilimitados y el historial completo está disponible. Si no renuevas, el plan vuelve a Base al terminar el periodo.",
                )}
              </p>
            </div>
          ) : (
            <div className="plan-base-note">
              <p>
                {t("Te quedan {remaining} análisis este mes. Cuando se agoten, el historial y las mediciones siguen funcionando; solo se bloquea el diagnóstico nuevo.", {
                  remaining: quota.remaining,
                })}
              </p>
            </div>
          )}
        </section>

        <section className="pro-offer">
          <div className="pro-offer-head">
            <span className="badge badge-accent">Aquiles Pro</span>
            <div className="pro-price">
              <span>{euro(price, locale)}</span>
              <small>/ 30 {t("días")}</small>
            </div>
          </div>
          <ul className="pro-features">
            <li>
              <InfinityIcon size={16} /> {t("Análisis técnicos ilimitados")}
            </li>
            <li>
              <Sparkles size={16} /> {t("Diagnóstico con motor IA + reglas Aquiles")}
            </li>
            <li>
              <Zap size={16} /> {t("Comparativas completas contra todo tu historial")}
            </li>
            <li>
              <ShieldCheck size={16} /> {t("Pago seguro con Stripe")}
            </li>
          </ul>
          <form action={startProAction}>
            <button type="submit" className="btn btn-primary btn-lg btn-block">
              <CreditCard size={17} /> {pro ? t("Renovar 30 días") : t("Activar Pro")}
            </button>
          </form>
          <div className="price-methods">
            <span>{t("Métodos aceptados")}</span>
            <PaymentBrands />
          </div>
          <p className="pro-offer-note">
            {t("Pago único de {price} por 30 días. Sin renovación automática, sin sorpresas.", {
              price: euro(price, locale),
            })}
          </p>
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="panel-kicker">{t("Facturación")}</p>
            <h2>{t("Tus pagos")}</h2>
          </div>
          <ReceiptText size={19} className="panel-icon" />
        </div>

        {orders.length === 0 ? (
          <p className="small muted">{t("Todavía no hay pagos registrados.")}</p>
        ) : (
          <div className="history-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t("Fecha")}</th>
                  <th>{t("Concepto")}</th>
                  <th>{t("Importe")}</th>
                  <th>{t("Estado")}</th>
                  <th>{t("Referencia")}</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>{dateLong(order.createdAt, locale)}</td>
                    <td>{order.kind === "pro" ? t("Aquiles Pro · 30 días") : t("Sesión de entrenamiento")}</td>
                    <td className="numeric">{euro(order.amountCents, locale)}</td>
                    <td>
                      <span className={order.status === "paid" ? "badge badge-verified" : "badge badge-soft"}>
                        {statusLabel(order.status, locale)}
                      </span>
                    </td>
                    <td className="tiny muted">
                      {(() => {
                        const paidMethod = paymentMethodFromReference(order.stripeSessionId);
                        return paidMethod ? (
                          <b className="pay-method-tag">{t(paymentMethodInfo(paidMethod).label)}</b>
                        ) : null;
                      })()}
                      <span className="pay-ref-text">{order.stripeSessionId ?? "—"}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="panel-foot">
          <span>
            {t("Total pagado:")} <b>{euro(paidTotal, locale)}</b> · {t("{n} compras de Pro", { n: proOrders.length })}
          </span>
          <span>{t("Los reembolsos se gestionan desde administración.")}</span>
        </div>
      </section>

      <div className="billing-note">
        <ShieldCheck size={18} />
        <p>
          {t("Los pagos se procesan con Stripe o en modo demo con el correo")} <b>{user.email}</b>.{" "}
          {t(
            "Aquiles no almacena números de tarjeta. Si necesitas una factura, el justificante de Stripe sirve como comprobante.",
          )}
        </p>
        <Link href="/precios" className="panel-link">
          {t("Ver precios públicos")} <ArrowUpRight size={14} />
        </Link>
      </div>
    </div>
  );
}
