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
import { proPriceCents } from "@/lib/env";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Suscripción",
};

export default async function SubscriptionPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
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
          <p className="eyebrow">Cuenta</p>
          <h1>Tu plan.</h1>
          <p className="page-sub">
            El plan Base incluye tres análisis al mes. Pro quita el límite y añade comparativas
            completas. Se paga con Stripe y se cancela cuando quieras.
          </p>
        </div>
      </header>

      {params.ok === "pro" && (
        <div className="form-ok">
          Pago completado. El plan Pro está activo durante 30 días desde hoy.
        </div>
      )}
      {params.error && <div className="form-error">{params.error}</div>}

      <div className="subscription-grid">
        <section className={`plan-status${pro ? " is-pro" : ""}`}>
          <div className="plan-status-head">
            <div>
              <p className="panel-kicker">Plan actual</p>
              <h2>{pro ? "Aquiles Pro" : "Aquiles Base"}</h2>
            </div>
            <span className={`plan-status-badge${pro ? " pro" : ""}`}>{pro ? "PRO" : "BASE"}</span>
          </div>

          <div className="plan-status-facts">
            <div>
              <span>Análisis IA este mes</span>
              <strong>
                {quota.used}
                <small>{pro ? " · sin límite" : ` de ${quota.limit}`}</small>
              </strong>
            </div>
            <div>
              <span>Renovación</span>
              <strong>{renewsAt ? dateLong(renewsAt.toISOString()) : "—"}</strong>
            </div>
            <div>
              <span>Días restantes</span>
              <strong>{pro ? daysLeft : "—"}</strong>
            </div>
          </div>

          {pro ? (
            <div className="pro-active-note">
              <BadgeCheck size={18} />
              <p>
                Pro activo. Los análisis son ilimitados y el historial completo está disponible.
                Si no renuevas, el plan vuelve a Base al terminar el periodo.
              </p>
            </div>
          ) : (
            <div className="plan-base-note">
              <p>
                Te quedan <b>{quota.remaining}</b> análisis este mes. Cuando se agoten, el historial
                y las mediciones siguen funcionando; solo se bloquea el diagnóstico nuevo.
              </p>
            </div>
          )}
        </section>

        <section className="pro-offer">
          <div className="pro-offer-head">
            <span className="badge badge-accent">Aquiles Pro</span>
            <div className="pro-price">
              <span>{euro(price)}</span>
              <small>/ 30 días</small>
            </div>
          </div>
          <ul className="pro-features">
            <li>
              <InfinityIcon size={16} /> Análisis técnicos ilimitados
            </li>
            <li>
              <Sparkles size={16} /> Diagnóstico con motor IA + reglas Aquiles
            </li>
            <li>
              <Zap size={16} /> Comparativas completas contra todo tu historial
            </li>
            <li>
              <ShieldCheck size={16} /> Pago seguro con Stripe
            </li>
          </ul>
          <form action={startProAction}>
            <button type="submit" className="btn btn-primary btn-lg btn-block">
              <CreditCard size={17} /> {pro ? "Renovar 30 días" : "Activar Pro"}
            </button>
          </form>
          <p className="pro-offer-note">
            Pago único de {euro(price)} por 30 días. Sin renovación automática, sin sorpresas.
          </p>
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="panel-kicker">Facturación</p>
            <h2>Tus pagos</h2>
          </div>
          <ReceiptText size={19} className="panel-icon" />
        </div>

        {orders.length === 0 ? (
          <p className="small muted">Todavía no hay pagos registrados.</p>
        ) : (
          <div className="history-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Concepto</th>
                  <th>Importe</th>
                  <th>Estado</th>
                  <th>Referencia</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>{dateLong(order.createdAt)}</td>
                    <td>{order.kind === "pro" ? "Aquiles Pro · 30 días" : "Sesión de entrenamiento"}</td>
                    <td className="numeric">{euro(order.amountCents)}</td>
                    <td>
                      <span className={order.status === "paid" ? "badge badge-verified" : "badge badge-soft"}>
                        {statusLabel(order.status)}
                      </span>
                    </td>
                    <td className="tiny muted">{order.stripeSessionId ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="panel-foot">
          <span>
            Total pagado: <b>{euro(paidTotal)}</b> · {proOrders.length} compras de Pro
          </span>
          <span>Los reembolsos se gestionan desde administración.</span>
        </div>
      </section>

      <div className="billing-note">
        <ShieldCheck size={18} />
        <p>
          Los pagos se procesan en Stripe con el correo <b>{user.email}</b>. Aquiles no almacena
          números de tarjeta. Si necesitas una factura, el justificante de Stripe sirve como
          comprobante.
        </p>
        <Link href="/precios" className="panel-link">
          Ver precios públicos <ArrowUpRight size={14} />
        </Link>
      </div>
    </div>
  );
}
