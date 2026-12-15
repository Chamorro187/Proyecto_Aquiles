import Link from "next/link";
import {
  BadgeCheck,
  CalendarCheck,
  CalendarClock,
  CircleAlert,
  CreditCard,
  Star,
  Users,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getTrainerByUserId, listPlayerReviews, listUserBookings } from "@/lib/data";
import { completeBookingAction, reviewBookingAction, startBookingPaymentAction } from "@/app/actions/bookings";
import { Stars } from "@/components/stars";
import { dateTime, euro, initials, statusLabel } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Reservas",
};

const statusClass: Record<string, string> = {
  pending: "badge badge-pending",
  paid: "badge badge-verified",
  completed: "badge badge-soft",
  cancelled: "badge badge-danger",
  refunded: "badge badge-danger",
};

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const user = await requireUser("/app/reservas");
  const params = await searchParams;
  const [bookings, reviews, trainer] = await Promise.all([
    listUserBookings(user),
    listPlayerReviews(user.id),
    getTrainerByUserId(user.id),
  ]);

  const reviewedBookings = new Set(reviews.map((review) => review.bookingId));
  const now = Date.now();
  const upcoming = bookings.filter(
    (booking) =>
      (booking.status === "paid" || booking.status === "pending") &&
      new Date(booking.scheduledAt).getTime() >= now - 3_600_000,
  );
  const past = bookings.filter((booking) => !upcoming.includes(booking));

  const okMessages: Record<string, string> = {
    resena: "Reseña publicada. La valoración del entrenador se ha actualizado.",
    completada: "Sesión marcada como completada. El jugador ya puede valorarla.",
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Agenda</p>
          <h1>Tus sesiones.</h1>
          <p className="page-sub">
            Reservas como jugador y, si eres entrenador, las sesiones que tienes que cerrar. El pago
            se gestiona antes de la videollamada.
          </p>
        </div>
        <div className="page-actions">
          <Link href="/app/entrenadores" className="btn btn-primary">
            <Users size={15} /> Buscar entrenador
          </Link>
        </div>
      </header>

      {params.ok && <div className="form-ok">{okMessages[params.ok] ?? "Operación completada."}</div>}
      {params.error && <div className="form-error">{params.error}</div>}

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="panel-kicker">Próximas</p>
            <h2>Sesiones confirmadas o pendientes</h2>
          </div>
          <CalendarClock size={19} className="panel-icon" />
        </div>

        {upcoming.length === 0 ? (
          <div className="empty-inline empty-inline-row">
            <div>
              <h3>Sin sesiones próximas</h3>
              <p>Un entrenador certificado ve cosas que el vídeo no te puede decir.</p>
            </div>
            <Link href="/app/entrenadores" className="btn btn-outline btn-sm">
              Ver entrenadores
            </Link>
          </div>
        ) : (
          <div className="booking-list">
            {upcoming.map((booking) => {
              const isTrainerView = trainer && booking.trainerId === trainer.id;
              return (
                <article key={booking.id} className="booking-row">
                  <div className="booking-row-date">
                    <b>{new Date(booking.scheduledAt).getDate()}</b>
                    <span>
                      {new Intl.DateTimeFormat("es-ES", { month: "short" })
                        .format(new Date(booking.scheduledAt))
                        .replace(".", "")}
                    </span>
                  </div>
                  <div className="booking-row-main">
                    <div className="booking-row-head">
                      <strong>
                        {isTrainerView ? booking.playerName ?? "Jugador" : booking.trainerName ?? "Entrenador"}
                      </strong>
                      <span className={statusClass[booking.status] ?? "badge"}>
                        {statusLabel(booking.status)}
                      </span>
                    </div>
                    <span className="booking-row-when">{dateTime(booking.scheduledAt)}</span>
                    {booking.playerNotes && <p className="booking-row-notes">“{booking.playerNotes}”</p>}
                    <span className="booking-row-price">{euro(booking.amountCents)} · 60 min</span>
                  </div>
                  <div className="booking-row-actions">
                    {booking.status === "pending" && !isTrainerView && (
                      <form action={startBookingPaymentAction}>
                        <input type="hidden" name="bookingId" value={booking.id} />
                        <button type="submit" className="btn btn-primary btn-sm">
                          <CreditCard size={14} /> Pagar
                        </button>
                      </form>
                    )}
                    {isTrainerView && (booking.status === "paid" || booking.status === "pending") && (
                      <form action={completeBookingAction}>
                        <input type="hidden" name="bookingId" value={booking.id} />
                        <button type="submit" className="btn btn-outline btn-sm">
                          <CalendarCheck size={14} /> Cerrar sesión
                        </button>
                      </form>
                    )}
                    {booking.trainerId && !isTrainerView && (
                      <Link href={`/entrenadores/${booking.trainerId}`} className="tiny link-plain">
                        Ver perfil
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="panel-kicker">Historial</p>
            <h2>Completadas y canceladas</h2>
          </div>
        </div>

        {past.length === 0 ? (
          <p className="small muted">Todavía no hay sesiones pasadas.</p>
        ) : (
          <div className="booking-list">
            {past.map((booking) => {
              const reviewed = reviewedBookings.has(booking.id);
              const canReview = booking.playerId === user.id && booking.status === "completed" && !reviewed;
              return (
                <article key={booking.id} className="booking-row past">
                  <div className="booking-row-date flat">
                    <b>{new Date(booking.scheduledAt).getDate()}</b>
                    <span>
                      {new Intl.DateTimeFormat("es-ES", { month: "short" })
                        .format(new Date(booking.scheduledAt))
                        .replace(".", "")}
                    </span>
                  </div>
                  <div className="booking-row-main">
                    <div className="booking-row-head">
                      <strong>{booking.trainerName ?? "Entrenador"}</strong>
                      <span className={statusClass[booking.status] ?? "badge"}>
                        {statusLabel(booking.status)}
                      </span>
                    </div>
                    <span className="booking-row-when">{dateTime(booking.scheduledAt)}</span>
                    {reviewed && (
                      <span className="booking-reviewed">
                        <BadgeCheck size={13} /> Reseña publicada
                      </span>
                    )}
                    {canReview && (
                      <form action={reviewBookingAction} className="review-form">
                        <input type="hidden" name="bookingId" value={booking.id} />
                        <div className="review-form-head">
                          <Stars value={5} size={13} />
                          <span>Valora la sesión</span>
                        </div>
                        <div className="review-form-row">
                          <label className="review-stars">
                            <span>Estrellas</span>
                            <select name="rating" defaultValue="5" required>
                              <option value="5">5 · Excelente</option>
                              <option value="4">4 · Muy bien</option>
                              <option value="3">3 · Correcta</option>
                              <option value="2">2 · Mejorable</option>
                              <option value="1">1 · Mala</option>
                              <option value="0">0 · Sin valoración</option>
                            </select>
                          </label>
                          <label className="review-comment">
                            <span>Comentario</span>
                            <textarea
                              name="comment"
                              required
                              minLength={12}
                              maxLength={800}
                              rows={2}
                              placeholder="Qué te llevaste de la sesión, qué faltó, qué repetirías…"
                            />
                          </label>
                        </div>
                        <button type="submit" className="btn btn-outline btn-sm">
                          <Star size={14} /> Publicar reseña
                        </button>
                      </form>
                    )}
                  </div>
                  <div className="booking-row-actions">
                    <span className="booking-row-price">{euro(booking.amountCents)}</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <div className="booking-policy">
        <CircleAlert size={18} />
        <div>
          <strong>Cambios y cancelaciones</strong>
          <p>
            El pago se realiza al reservar. Si el entrenador cancela, Stripe devuelve el importe
            íntegro. Si necesitas mover la sesión, escribe al entrenador desde la reserva antes de
            las 24 horas previas.
          </p>
        </div>
      </div>
    </div>
  );
}
