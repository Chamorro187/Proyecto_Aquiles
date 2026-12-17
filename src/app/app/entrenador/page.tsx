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
import { intlLocale } from "@/lib/i18n-shared";
import { getT } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("Panel entrenador") };
}

export default async function TrainerPanelPage() {
  const { locale, t } = await getT();
  const user = await requireUser("/app/entrenador");
  const trainer = await getTrainerByUserId(user.id);

  if (!trainer) {
    return (
      <div className="page">
        <header className="page-head">
          <div>
            <p className="eyebrow">{t("Panel entrenador")}</p>
            <h1>{t("Tu perfil profesional.")}</h1>
            <p className="page-sub">
              {t(
                "Esta cuenta no tiene un perfil de entrenador asociado. El alta la gestiona el equipo: se revisa la certificación federativa antes de publicar.",
              )}
            </p>
          </div>
        </header>
        <div className="empty-state">
          <Users size={30} strokeWidth={1.4} />
          <h3>{t("Cuenta de jugador")}</h3>
          <p>
            {t(
              "Si eres entrenador y quieres aparecer en el marketplace, envía tu certificación y el número de federación desde el correo de soporte. Un administrador activará el perfil.",
            )}
          </p>
          <Link href="/app" className="btn btn-outline">
            {t("Volver al panel")}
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
          <p className="eyebrow">{t("Panel entrenador")}</p>
          <h1>{trainer.displayName}.</h1>
          <p className="page-sub">
            {t(trainer.federation)} · {t("nº {id}", { id: trainer.certificationId })}.{" "}
            {trainer.verified
              ? t("Perfil verificado y visible en el marketplace.")
              : t("Certificación en revisión: el perfil no acepta reservas todavía.")}
          </p>
        </div>
        <div className="page-actions">
          <Link href={`/entrenadores/${trainer.id}`} className="btn btn-outline">
            {t("Ver perfil público")} <ArrowUpRight size={15} />
          </Link>
        </div>
      </header>

      {!trainer.verified && (
        <div className="form-error">
          <CircleAlert size={17} />{" "}
          {t(
            "La certificación está pendiente de revisión. Un administrador debe verificarla antes de que los jugadores puedan reservar.",
          )}
        </div>
      )}

      <section className="trainer-kpis">
        <article>
          <span>
            <Wallet size={14} /> {t("Ingresos confirmados")}
          </span>
          <strong>{euro(revenue, locale)}</strong>
          <em>{t("{n} sesiones completadas", { n: completed.length })}</em>
        </article>
        <article>
          <span>
            <CalendarCheck size={14} /> {t("Sesiones por cerrar")}
          </span>
          <strong>{pendingClose.length}</strong>
          <em>{t("Marca completada al terminar la videollamada")}</em>
        </article>
        <article>
          <span>
            <Star size={14} /> {t("Valoración media")}
          </span>
          <strong>{trainer.rating.toFixed(1)}</strong>
          <em>
            {t("{reviews} reseñas · {sessions} sesiones históricas", {
              reviews: trainer.ratingCount,
              sessions: trainer.sessionsCount,
            })}
          </em>
        </article>
        <article>
          <span>
            <TrendingUp size={14} /> {t("Precio actual")}
          </span>
          <strong>{euro(trainer.priceCents, locale)}</strong>
          <em>{t("por sesión de 60 minutos")}</em>
        </article>
      </section>

      <div className="trainer-panel-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">{t("Agenda")}</p>
              <h2>{t("Sesiones contigo")}</h2>
            </div>
            <span className="badge badge-soft">{t("{n} reservas", { n: own.length })}</span>
          </div>

          {own.length === 0 ? (
            <div className="empty-inline">
              <CalendarCheck size={26} strokeWidth={1.4} />
              <h3>{t("Sin reservas todavía")}</h3>
              <p>{t("Cuando alguien reserve contigo aparecerá aquí con su nota y su nombre.")}</p>
            </div>
          ) : (
            <div className="booking-list">
              {own.map((booking) => (
                <article key={booking.id} className="booking-row past">
                  <div className="booking-row-date flat">
                    <b>{new Date(booking.scheduledAt).getDate()}</b>
                    <span>
                      {new Intl.DateTimeFormat(intlLocale(locale), { month: "short" })
                        .format(new Date(booking.scheduledAt))
                        .replace(".", "")}
                    </span>
                  </div>
                  <div className="booking-row-main">
                    <div className="booking-row-head">
                      <strong>{booking.playerName ?? t("Jugador")}</strong>
                      <span className={booking.status === "paid" ? "badge badge-verified" : "badge badge-soft"}>
                        {statusLabel(booking.status, locale)}
                      </span>
                    </div>
                    <span className="booking-row-when">{dateTime(booking.scheduledAt, locale)}</span>
                    {booking.playerNotes && <p className="booking-row-notes">“{t(booking.playerNotes)}”</p>}
                  </div>
                  <div className="booking-row-actions">
                    {(booking.status === "paid" || booking.status === "pending") && (
                      <form action={completeBookingAction}>
                        <input type="hidden" name="bookingId" value={booking.id} />
                        <button type="submit" className="btn btn-outline btn-sm">
                          <CalendarCheck size={14} /> {t("Cerrar")}
                        </button>
                      </form>
                    )}
                    {booking.status === "completed" && <span className="tiny muted">{t("Cerrada")}</span>}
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
                <p className="panel-kicker">{t("Certificación")}</p>
                <h2>{t("Estado del perfil")}</h2>
              </div>
              {trainer.verified ? (
                <BadgeCheck size={20} className="trainer-verified-icon" />
              ) : (
                <CircleAlert size={20} className="panel-icon" />
              )}
            </div>
            <dl className="account-list">
              <div>
                <dt>{t("Federación")}</dt>
                <dd>{t(trainer.federation)}</dd>
              </div>
              <div>
                <dt>{t("Número")}</dt>
                <dd>{trainer.certificationId}</dd>
              </div>
              <div>
                <dt>{t("Estado")}</dt>
                <dd>{trainer.verified ? t("Verificada") : t("En revisión")}</dd>
              </div>
              <div>
                <dt>{t("Especialidades")}</dt>
                <dd>{trainer.specialties.map((item) => t(item)).join(" · ")}</dd>
              </div>
              <div>
                <dt>{t("Idiomas")}</dt>
                <dd>{trainer.languages.map((item) => t(item)).join(" · ")}</dd>
              </div>
              <div>
                <dt>{t("Plan")}</dt>
                <dd>{pro ? "Pro" : "Base"}</dd>
              </div>
            </dl>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="panel-kicker">{t("Valoraciones")}</p>
                <h2>{t("Últimas reseñas")}</h2>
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
                  <p>{t(review.comment)}</p>
                </article>
              ))}
              {reviews.length === 0 && <p className="small muted">{t("Sin reseñas publicadas todavía.")}</p>}
            </div>
          </section>

          <div className="verification-card">
            <CreditCard size={18} />
            <div>
              <strong>{t("Los pagos los gestiona Stripe")}</strong>
              <p>
                {t(
                  "El importe se cobra al reservar. El reembolso lo puede ordenar un administrador desde el panel de pedidos.",
                )}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
