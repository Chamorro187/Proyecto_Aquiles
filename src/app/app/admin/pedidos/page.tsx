import {
  BadgeCheck,
  CalendarCheck,
  CircleAlert,
  CreditCard,
  ReceiptText,
  RotateCcw,
  Wallet,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { listAllBookingsAdmin, listAllOrdersAdmin } from "@/lib/data";
import { adminRefundOrderAction, adminSetBookingStatusAction } from "@/app/actions/admin";
import { dateLong, dateTime, euro, statusLabel } from "@/lib/format";
import { getT } from "@/lib/i18n";
import { paymentMethodFromReference, paymentMethodInfo } from "@/lib/payments";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: `${t("Pedidos")} · ${t("Administración")}` };
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { locale, t } = await getT();
  await requireAdmin();
  const params = await searchParams;
  const [orders, bookings] = await Promise.all([listAllOrdersAdmin(), listAllBookingsAdmin()]);

  const paid = orders.filter((order) => order.status === "paid");
  const refunded = orders.filter((order) => order.status === "refunded");
  const revenue = paid.reduce((sum, order) => sum + order.amountCents, 0);

  const okMessages: Record<string, string> = {
    reembolso: t("Pedido reembolsado y reserva actualizada."),
    reserva: t("Estado de la reserva actualizado."),
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">{t("Administración · pagos")}</p>
          <h1>{t("Pedidos y reservas.")}</h1>
          <p className="page-sub">
            {t(
              "Cada sesión y cada Pro generan un pedido. Los reembolsos se ejecutan en Stripe cuando la clave real está configurada; en demo solo cambian el estado.",
            )}
          </p>
        </div>
      </header>

      {params.ok && <div className="form-ok">{okMessages[params.ok] ?? t("Cambios guardados.")}</div>}
      {params.error && <div className="form-error">{params.error}</div>}

      <section className="admin-kpis">
        <article>
          <span>
            <Wallet size={14} /> {t("Ingresos netos")}
          </span>
          <strong>{euro(revenue, locale)}</strong>
          <em>{t("{n} pedidos pagados", { n: paid.length })}</em>
        </article>
        <article>
          <span>
            <ReceiptText size={14} /> {t("Pedidos")}
          </span>
          <strong>{orders.length}</strong>
          <em>
            {t("{n} pendientes", { n: orders.filter((order) => order.status === "pending").length })}
          </em>
        </article>
        <article>
          <span>
            <RotateCcw size={14} /> {t("Reembolsos")}
          </span>
          <strong>{refunded.length}</strong>
          <em>
            {t("{amount} devueltos", {
              amount: euro(refunded.reduce((sum, order) => sum + order.amountCents, 0), locale),
            })}
          </em>
        </article>
        <article>
          <span>
            <CalendarCheck size={14} /> {t("Reservas")}
          </span>
          <strong>{bookings.length}</strong>
          <em>
            {t("{n} sin pagar", {
              n: bookings.filter((booking) => booking.status === "pending").length,
            })}
          </em>
        </article>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="panel-kicker">{t("Cobros")}</p>
            <h2>{t("Pedidos")}</h2>
          </div>
          <CreditCard size={19} className="panel-icon" />
        </div>

        {orders.length === 0 ? (
          <p className="small muted">{t("Sin pedidos registrados.")}</p>
        ) : (
          <div className="history-table-wrap">
            <table className="data-table admin-table">
              <thead>
                <tr>
                  <th>{t("Fecha")}</th>
                  <th>{t("Usuario")}</th>
                  <th>{t("Concepto")}</th>
                  <th>{t("Importe")}</th>
                  <th>{t("Método / referencia")}</th>
                  <th>{t("Estado")}</th>
                  <th>{t("Acción")}</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="tiny muted">{dateLong(order.createdAt, locale)}</td>
                    <td>{order.userName ?? "—"}</td>
                    <td>
                      <div className="order-concept">
                        <span className={`badge ${order.kind === "pro" ? "badge-accent" : "badge-soft"}`}>
                          {order.kind === "pro" ? "Pro" : t("Sesión")}
                        </span>
                        {order.bookingId && <span className="tiny muted">{order.bookingId.slice(0, 8)}…</span>}
                      </div>
                    </td>
                    <td className="numeric">{euro(order.amountCents, locale)}</td>
                    <td className="tiny muted">
                      {(() => {
                        const paidMethod = paymentMethodFromReference(order.stripeSessionId);
                        return paidMethod ? (
                          <b className="pay-method-tag">{t(paymentMethodInfo(paidMethod).label)}</b>
                        ) : null;
                      })()}
                      <span className="pay-ref-text">{order.stripeSessionId ?? "—"}</span>
                    </td>
                    <td>
                      <span
                        className={
                          order.status === "paid"
                            ? "badge badge-verified"
                            : order.status === "refunded"
                              ? "badge badge-danger"
                              : "badge badge-pending"
                        }
                      >
                        {statusLabel(order.status, locale)}
                      </span>
                    </td>
                    <td>
                      {order.status === "paid" ? (
                        <form action={adminRefundOrderAction}>
                          <input type="hidden" name="orderId" value={order.id} />
                          <button type="submit" className="btn btn-danger btn-xs">
                            <RotateCcw size={12} /> {t("Reembolsar")}
                          </button>
                        </form>
                      ) : (
                        <span className="tiny muted">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="panel-foot">
          <span>{t("Los importes se muestran en EUR.")}</span>
          <span>{t("Stripe gestiona los cargos; la base guarda la referencia.")}</span>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="panel-kicker">{t("Agenda")}</p>
            <h2>{t("Reservas")}</h2>
          </div>
          <CalendarCheck size={19} className="panel-icon" />
        </div>

        {bookings.length === 0 ? (
          <p className="small muted">{t("Sin reservas registradas.")}</p>
        ) : (
          <div className="history-table-wrap">
            <table className="data-table admin-table">
              <thead>
                <tr>
                  <th>{t("Fecha de sesión")}</th>
                  <th>{t("Jugador")}</th>
                  <th>{t("Entrenador")}</th>
                  <th>{t("Importe")}</th>
                  <th>{t("Estado")}</th>
                  <th>{t("Cambiar estado")}</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td className="tiny muted">{dateTime(booking.scheduledAt, locale)}</td>
                    <td>{booking.playerName ?? "—"}</td>
                    <td>{booking.trainerName ?? "—"}</td>
                    <td className="numeric">{euro(booking.amountCents, locale)}</td>
                    <td>
                      <span
                        className={
                          booking.status === "paid" || booking.status === "completed"
                            ? "badge badge-verified"
                            : booking.status === "pending"
                              ? "badge badge-pending"
                              : "badge badge-danger"
                        }
                      >
                        {statusLabel(booking.status, locale)}
                      </span>
                    </td>
                    <td>
                      <form action={adminSetBookingStatusAction} className="inline-form">
                        <input type="hidden" name="bookingId" value={booking.id} />
                        <select name="status" defaultValue={booking.status} aria-label={t("Estado de la reserva")}>
                          <option value="pending">{t("Pendiente")}</option>
                          <option value="paid">{t("Pagada")}</option>
                          <option value="completed">{t("Completada")}</option>
                          <option value="cancelled">{t("Cancelada")}</option>
                          <option value="refunded">{t("Reembolsada")}</option>
                        </select>
                        <button type="submit" className="btn btn-outline btn-xs">
                          <BadgeCheck size={12} /> {t("Aplicar")}
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="admin-demo-note">
        <CircleAlert size={18} />
        <div>
          <strong>{t("Reembolso real")}</strong>
          <p>
            {t(
              "Con STRIPE_SECRET_KEY configurada, el reembolso se crea en Stripe sobre el PaymentIntent guardado por el webhook. Sin clave, solo se actualiza el estado local.",
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
