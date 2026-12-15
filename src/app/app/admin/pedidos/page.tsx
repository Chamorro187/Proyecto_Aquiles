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

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Pedidos · Administración",
};

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const [orders, bookings] = await Promise.all([listAllOrdersAdmin(), listAllBookingsAdmin()]);

  const paid = orders.filter((order) => order.status === "paid");
  const refunded = orders.filter((order) => order.status === "refunded");
  const revenue = paid.reduce((sum, order) => sum + order.amountCents, 0);

  const okMessages: Record<string, string> = {
    reembolso: "Pedido reembolsado y reserva actualizada.",
    reserva: "Estado de la reserva actualizado.",
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Administración · pagos</p>
          <h1>Pedidos y reservas.</h1>
          <p className="page-sub">
            Cada sesión y cada Pro generan un pedido. Los reembolsos se ejecutan en Stripe cuando la
            clave real está configurada; en demo solo cambian el estado.
          </p>
        </div>
      </header>

      {params.ok && <div className="form-ok">{okMessages[params.ok] ?? "Cambios guardados."}</div>}
      {params.error && <div className="form-error">{params.error}</div>}

      <section className="admin-kpis">
        <article>
          <span>
            <Wallet size={14} /> Ingresos netos
          </span>
          <strong>{euro(revenue)}</strong>
          <em>{paid.length} pedidos pagados</em>
        </article>
        <article>
          <span>
            <ReceiptText size={14} /> Pedidos
          </span>
          <strong>{orders.length}</strong>
          <em>{orders.filter((order) => order.status === "pending").length} pendientes</em>
        </article>
        <article>
          <span>
            <RotateCcw size={14} /> Reembolsos
          </span>
          <strong>{refunded.length}</strong>
          <em>{euro(refunded.reduce((sum, order) => sum + order.amountCents, 0))} devueltos</em>
        </article>
        <article>
          <span>
            <CalendarCheck size={14} /> Reservas
          </span>
          <strong>{bookings.length}</strong>
          <em>{bookings.filter((booking) => booking.status === "pending").length} sin pagar</em>
        </article>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="panel-kicker">Cobros</p>
            <h2>Pedidos</h2>
          </div>
          <CreditCard size={19} className="panel-icon" />
        </div>

        {orders.length === 0 ? (
          <p className="small muted">Sin pedidos registrados.</p>
        ) : (
          <div className="history-table-wrap">
            <table className="data-table admin-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Usuario</th>
                  <th>Concepto</th>
                  <th>Importe</th>
                  <th>Sesión Stripe</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="tiny muted">{dateLong(order.createdAt)}</td>
                    <td>{order.userName ?? "—"}</td>
                    <td>
                      <div className="order-concept">
                        <span className={`badge ${order.kind === "pro" ? "badge-accent" : "badge-soft"}`}>
                          {order.kind === "pro" ? "Pro" : "Sesión"}
                        </span>
                        {order.bookingId && <span className="tiny muted">{order.bookingId.slice(0, 8)}…</span>}
                      </div>
                    </td>
                    <td className="numeric">{euro(order.amountCents)}</td>
                    <td className="tiny muted">{order.stripeSessionId ?? "—"}</td>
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
                        {statusLabel(order.status)}
                      </span>
                    </td>
                    <td>
                      {order.status === "paid" ? (
                        <form action={adminRefundOrderAction}>
                          <input type="hidden" name="orderId" value={order.id} />
                          <button type="submit" className="btn btn-danger btn-xs">
                            <RotateCcw size={12} /> Reembolsar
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
          <span>Los importes se muestran en EUR.</span>
          <span>Stripe gestiona los cargos; la base guarda la referencia.</span>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="panel-kicker">Agenda</p>
            <h2>Reservas</h2>
          </div>
          <CalendarCheck size={19} className="panel-icon" />
        </div>

        {bookings.length === 0 ? (
          <p className="small muted">Sin reservas registradas.</p>
        ) : (
          <div className="history-table-wrap">
            <table className="data-table admin-table">
              <thead>
                <tr>
                  <th>Fecha de sesión</th>
                  <th>Jugador</th>
                  <th>Entrenador</th>
                  <th>Importe</th>
                  <th>Estado</th>
                  <th>Cambiar estado</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td className="tiny muted">{dateTime(booking.scheduledAt)}</td>
                    <td>{booking.playerName ?? "—"}</td>
                    <td>{booking.trainerName ?? "—"}</td>
                    <td className="numeric">{euro(booking.amountCents)}</td>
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
                        {statusLabel(booking.status)}
                      </span>
                    </td>
                    <td>
                      <form action={adminSetBookingStatusAction} className="inline-form">
                        <input type="hidden" name="bookingId" value={booking.id} />
                        <select name="status" defaultValue={booking.status} aria-label="Estado de la reserva">
                          <option value="pending">Pendiente</option>
                          <option value="paid">Pagada</option>
                          <option value="completed">Completada</option>
                          <option value="cancelled">Cancelada</option>
                          <option value="refunded">Reembolsada</option>
                        </select>
                        <button type="submit" className="btn btn-outline btn-xs">
                          <BadgeCheck size={12} /> Aplicar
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
          <strong>Reembolso real</strong>
          <p>
            Con <code>STRIPE_SECRET_KEY</code> configurada, el reembolso se crea en Stripe sobre el
            PaymentIntent guardado por el webhook. Sin clave, solo se actualiza el estado local.
          </p>
        </div>
      </div>
    </div>
  );
}
