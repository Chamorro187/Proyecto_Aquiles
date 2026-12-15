import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
  CircleAlert,
  CreditCard,
  Star,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { isPro, requireUser } from "@/lib/auth";
import {
  getTrainerByUserId,
  listTrainerReviews,
  listUserBookings,
} from "@/lib/data";
import { completeBookingAction } from "@/app/actions/bookings";
import { Stars } from "@/components/stars";
import { dateTime, euro, initials, statusLabel } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Panel entrenador",
};

export default async function TrainerPanelPage() {
  const user = await requireUser("/app/entrenador");
  const trainer = await getTrainerByUserId(user.id);

  if (!trainer) {
    return (
      <div className="page">
        <header className="page-head">
          <div>
            <p className="eyebrow">Panel entrenador</p>
            <h1>Tu perfil profesional.</h1>
            <p className="page-sub">
              Esta cuenta no tiene un perfil de entrenador asociado. El alta la gestiona el equipo:
              se revisa la certificación federativa antes de publicar.
            </p>
          </div>
        </header>
        <div className="empty-state">
          <Users size={30} strokeWidth={1.4} />
          <h3>Cuenta de jugador</h3>
          <p>
            Si eres entrenador y quieres aparecer en el marketplace, envía tu certificación y el
            número de federación desde el correo de soporte. Un administrador activará el perfil.
          </p>
          <Link href="/app" className="btn btn-outline">
            Volver al panel
          </Link>
        </div>
      </div>
    );
  }

  const [bookings, reviews] = await Promise.all([
    listUserBookings(user),
    listTrainerReviews(trainer.id),
  ]);
  const own = bookings.filter((booking) => booking.trainerId === trainer.id);
  const pendingClose = own.filter((booking) => booking.status === "paid" || booking.status === "pending");
  const completed = own.filter((booking) => booking.status === "completed");
  const revenue = own
    .filter((booking) => booking.status === "paid" || booking.status === "completed")
    .reduce((sum, booking) => sum + booking.amountCents, 0);
  const pro = isPro(user);

  const distribution = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: reviews.filter((review) => review.rating === stars).length,
  }));

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Panel entrenador</p>
          <h1>{trainer.displayName}.</h1>
          <p className="page-sub">
            {trainer.federation} · nº {trainer.certificationId}.{" "}
            {trainer.verified
              ? "Perfil verificado y visible en el marketplace."
              : "Certificación en revisión: el perfil no acepta reservas todavía."}
          </p>
        </div>
        <div className="page-actions">
          <Link href={`/entrenadores/${trainer.id}`} className="btn btn-outline">
            Ver perfil público <ArrowUpRight size={15} />
          </Link>
        </div>
      </header>

      {!trainer.verified && (
        <div className="form-error">
          <CircleAlert size={17} /> La certificación está pendiente de revisión. Un administrador
          debe verificarla antes de que los jugadores puedan reservar.
        </div>
      )}

      <section className="trainer-kpis">
        <article>
          <span>
            <Wallet size={14} /> Ingresos confirmados
          </span>
          <strong>{euro(revenue)}</strong>
          <em>{completed.length} sesiones completadas</em>
        </article>
        <article>
          <span>
            <CalendarCheck size={14} /> Sesiones por cerrar
          </span>
          <strong>{pendingClose.length}</strong>
          <em>Marca completada al terminar la videollamada</em>
        </article>
        <article>
          <span>
            <Star size={14} /> Valoración media
          </span>
          <strong>{trainer.rating.toFixed(1)}</strong>
          <em>{trainer.ratingCount} reseñas · {trainer.sessionsCount} sesiones históricas</em>
        </article>
        <article>
          <span>
            <TrendingUp size={14} /> Precio actual
          </span>
          <strong>{euro(trainer.priceCents)}</strong>
          <em>por sesión de 60 minutos</em>
        </article>
      </section>

      <div className="trainer-panel-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">Agenda</p>
              <h2>Sesiones contigo</h2>
            </div>
            <span className="badge badge-soft">{own.length} reservas</span>
          </div>

          {own.length === 0 ? (
            <div className="empty-inline">
              <CalendarCheck size={26} strokeWidth={1.4} />
              <h3>Sin reservas todavía</h3>
              <p>Cuando alguien reserve contigo aparecerá aquí con su nota y su nombre.</p>
            </div>
          ) : (
            <div className="booking-list">
              {own.map((booking) => (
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
                      <strong>{booking.playerName ?? "Jugador"}</strong>
                      <span className={booking.status === "paid" ? "badge badge-verified" : "badge badge-soft"}>
                        {statusLabel(booking.status)}
                      </span>
                    </div>
                    <span className="booking-row-when">{dateTime(booking.scheduledAt)}</span>
                    {booking.playerNotes && <p className="booking-row-notes">“{booking.playerNotes}”</p>}
                  </div>
                  <div className="booking-row-actions">
                    {(booking.status === "paid" || booking.status === "pending") && (
                      <form action={completeBookingAction}>
                        <input type="hidden" name="bookingId" value={booking.id} />
                        <button type="submit" className="btn btn-outline btn-sm">
                          <CalendarCheck size={14} /> Cerrar
                        </button>
                      </form>
                    )}
                    {booking.status === "completed" && <span className="tiny muted">Cerrada</span>}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <aside className="trainer-panel-aside">
          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="panel-kicker">Certificación</p>
                <h2>Estado del perfil</h2>
              </div>
              {trainer.verified ? (
                <BadgeCheck size={20} className="trainer-verified-icon" />
              ) : (
                <CircleAlert size={20} className="panel-icon" />
              )}
            </div>
            <dl className="account-list">
              <div>
                <dt>Federación</dt>
                <dd>{trainer.federation}</dd>
              </div>
              <div>
                <dt>Número</dt>
                <dd>{trainer.certificationId}</dd>
              </div>
              <div>
                <dt>Estado</dt>
                <dd>{trainer.verified ? "Verificada" : "En revisión"}</dd>
              </div>
              <div>
                <dt>Especialidades</dt>
                <dd>{trainer.specialties.join(" · ")}</dd>
              </div>
              <div>
                <dt>Idiomas</dt>
                <dd>{trainer.languages.join(" · ")}</dd>
              </div>
              <div>
                <dt>Plan</dt>
                <dd>{pro ? "Pro" : "Base"}</dd>
              </div>
            </dl>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="panel-kicker">Valoraciones</p>
                <h2>Últimas reseñas</h2>
              </div>
              <Stars value={trainer.rating} size={13} />
            </div>
            <div className="review-distribution trainer-distribution">
              {distribution.map((row) => (
                <div key={row.stars} className="review-bar-row">
                  <span>{row.stars}</span>
                  <Star size={10} fill="currentColor" />
                  <div className="review-bar">
                    <span style={{ width: `${reviews.length ? (row.count / reviews.length) * 100 : 0}%` }} />
                  </div>
                  <em>{row.count}</em>
                </div>
              ))}
            </div>
            <div className="trainer-review-list">
              {reviews.slice(0, 3).map((review) => (
                <article key={review.id}>
                  <div className="trainer-review-head">
                    <span className="avatar avatar-sm">{initials(review.playerName)}</span>
                    <strong>{review.playerName}</strong>
                    <Stars value={review.rating} size={11} />
                  </div>
                  <p>{review.comment}</p>
                </article>
              ))}
              {reviews.length === 0 && <p className="small muted">Sin reseñas publicadas todavía.</p>}
            </div>
          </section>

          <div className="verification-card">
            <CreditCard size={18} />
            <div>
              <strong>Los pagos los gestiona Stripe</strong>
              <p>
                El importe se cobra al reservar. El reembolso lo puede ordenar un administrador desde
                el panel de pedidos.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
