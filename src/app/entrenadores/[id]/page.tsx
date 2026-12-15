import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  CalendarDays,
  Check,
  Clock,
  FileVideo,
  Languages,
  ShieldCheck,
  Star,
  Wallet,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Stars } from "@/components/stars";
import { createBookingAction } from "@/app/actions/bookings";
import { getCurrentUser, firstName } from "@/lib/auth";
import { getTrainer, listTrainerReviews } from "@/lib/data";
import { euro, initials, toLocalInput } from "@/lib/format";
import { isDemoMode, stripeEnabled } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const trainer = await getTrainer(id);
  return {
    title: trainer ? `${trainer.displayName} · Entrenador` : "Entrenador",
    description: trainer?.bio,
  };
}

export default async function TrainerDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const [trainer, user] = await Promise.all([getTrainer(id), getCurrentUser()]);
  if (!trainer) notFound();
  const reviews = await listTrainerReviews(trainer.id);

  const tomorrow = new Date(Date.now() + 86_400_000);
  tomorrow.setHours(17, 0, 0, 0);
  const defaultDate = toLocalInput(tomorrow);
  const minDate = toLocalInput(new Date(Date.now() + 3_600_000));
  const nextPath = `/entrenadores/${trainer.id}`;
  const bookingDisabled = !trainer.verified || !trainer.active;

  const distribution = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: reviews.filter((review) => review.rating === stars).length,
  }));

  return (
    <>
      <SiteHeader />
      <main>
        <div className="profile-breadcrumb">
          <div className="shell">
            <Link href="/entrenadores" className="back-link">
              <ArrowLeft size={15} /> Todos los entrenadores
            </Link>
          </div>
        </div>

        <section className="profile-hero">
          <div className="shell profile-hero-inner">
            <div className="profile-identity">
              <span className="avatar avatar-xl profile-avatar">{initials(trainer.displayName)}</span>
              <div>
                <div className="profile-badges">
                  {trainer.verified ? (
                    <span className="badge badge-verified">
                      <BadgeCheck size={13} /> Certificación verificada
                    </span>
                  ) : (
                    <span className="badge badge-pending">Certificación en revisión</span>
                  )}
                  <span className="badge badge-soft">Nivel {trainer.level}</span>
                </div>
                <h1>{trainer.displayName}</h1>
                <p className="profile-federation">
                  {trainer.federation} · <span>{trainer.certificationId}</span>
                </p>
                <div className="profile-rating">
                  <Stars value={trainer.rating} size={16} />
                  <b>{trainer.rating.toFixed(1)}</b>
                  <span>({trainer.ratingCount} reseñas)</span>
                  <span className="profile-sep">·</span>
                  <span>{trainer.sessionsCount} sesiones</span>
                </div>
              </div>
            </div>
            <div className="profile-stats">
              <div>
                <strong>{euro(trainer.priceCents)}</strong>
                <span>sesión de 60 min</span>
              </div>
              <div>
                <strong>{trainer.availability.length}</strong>
                <span>franjas esta semana</span>
              </div>
              <div>
                <strong>{trainer.ratingCount}</strong>
                <span>reseñas verificadas</span>
              </div>
            </div>
          </div>
        </section>

        <section className="profile-body">
          <div className="shell profile-layout">
            <div className="profile-main">
              {query.error && <div className="form-error">{query.error}</div>}
              <section className="profile-section">
                <p className="eyebrow">Sobre el trabajo</p>
                <h2>Cómo entiende el salto</h2>
                <p className="profile-bio">{trainer.bio}</p>
              </section>

              <section className="profile-section">
                <h2>Especialidades</h2>
                <div className="profile-specialties">
                  {trainer.specialties.map((specialty) => (
                    <span key={specialty}>{specialty}</span>
                  ))}
                </div>
              </section>

              <section className="profile-section">
                <div className="profile-section-head">
                  <h2>Disponibilidad</h2>
                  <span className="tiny muted">Hora peninsular</span>
                </div>
                <div className="availability-grid">
                  {trainer.availability.map((slot) => (
                    <span key={slot} className="availability-slot">
                      <CalendarDays size={14} /> {slot}
                    </span>
                  ))}
                </div>
                <p className="profile-fineprint">
                  La reserva se confirma al pagar. Después de la sesión podrás valorarla con 0 a 5
                  estrellas. Si el entrenador cancela, el importe se devuelve íntegro.
                </p>
              </section>

              <section className="profile-section">
                <div className="profile-section-head">
                  <h2>Reseñas</h2>
                  <span className="rating-line">
                    <b>{trainer.rating.toFixed(1)}</b>/5 · {trainer.ratingCount} valoraciones
                  </span>
                </div>
                <div className="review-summary">
                  <div className="review-distribution">
                    {distribution.map((row) => (
                      <div key={row.stars} className="review-bar-row">
                        <span>{row.stars}</span>
                        <Star size={11} fill="currentColor" />
                        <div className="review-bar">
                          <span
                            style={{
                              width: `${trainer.ratingCount ? (row.count / Math.max(1, reviews.length)) * 100 : 0}%`,
                            }}
                          />
                        </div>
                        <em>{row.count}</em>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="review-list">
                  {reviews.length === 0 && (
                    <p className="muted small">Todavía no hay reseñas publicadas para este perfil.</p>
                  )}
                  {reviews.map((review) => (
                    <article key={review.id} className="review-item">
                      <div className="review-item-head">
                        <span className="avatar avatar-sm">{initials(review.playerName)}</span>
                        <div>
                          <strong>{review.playerName}</strong>
                          <span className="review-date">
                            {new Intl.DateTimeFormat("es-ES", {
                              month: "long",
                              year: "numeric",
                            }).format(new Date(review.createdAt))}
                          </span>
                        </div>
                        <Stars value={review.rating} size={13} />
                      </div>
                      <p>{review.comment}</p>
                      <span className="badge badge-verified review-verified">
                        <BadgeCheck size={11} /> Sesión completada
                      </span>
                    </article>
                  ))}
                </div>
              </section>
            </div>

            <aside className="booking-aside">
              <div className="booking-card">
                <div className="booking-card-head">
                  <span className="eyebrow">Reservar sesión</span>
                  <strong>{euro(trainer.priceCents)}</strong>
                </div>
                <p className="booking-card-sub">
                  60 minutos · vídeo revisado antes · plan de tareas al terminar.
                </p>

                <ul className="booking-includes">
                  <li>
                    <FileVideo size={15} /> Revisión de un salto grabado
                  </li>
                  <li>
                    <Award size={15} /> Entrenador con certificación revisada
                  </li>
                  <li>
                    <Clock size={15} /> 60 min por videollamada
                  </li>
                  <li>
                    <Wallet size={15} /> Pago seguro con Stripe
                  </li>
                </ul>

                {bookingDisabled ? (
                  <div className="notice-box">
                    Este perfil no acepta reservas mientras la certificación esté en revisión.
                  </div>
                ) : user ? (
                  user.role === "trainer" && trainer.userId === user.id ? (
                    <div className="notice-box">
                      Este es tu perfil público. Gestiona tus sesiones desde el panel.
                      <Link href="/app/entrenador"> Ir al panel</Link>
                    </div>
                  ) : (
                    <form action={createBookingAction} className="booking-form">
                      {query.error && <div className="form-error">{query.error}</div>}
                      <input type="hidden" name="trainerId" value={trainer.id} />
                      <label className="field">
                        <span>Fecha y hora</span>
                        <input
                          type="datetime-local"
                          name="scheduledAt"
                          required
                          min={minDate}
                          defaultValue={defaultDate}
                        />
                      </label>
                      <label className="field">
                        <span>Qué quieres revisar</span>
                        <textarea
                          name="notes"
                          rows={3}
                          placeholder="Ejemplo: salto con carrerilla, me duele la rodilla al aterrizar…"
                        />
                      </label>
                      <button type="submit" className="btn btn-primary btn-block">
                        Reservar y pagar
                      </button>
                      {isDemoMode() || !stripeEnabled() ? (
                        <p className="booking-demo">
                          Modo demo: se abrirá una pasarela de pago simulada. No se cobra nada.
                        </p>
                      ) : (
                        <p className="booking-demo">
                          Pago procesado por Stripe. No guardamos datos de tarjeta.
                        </p>
                      )}
                    </form>
                  )
                ) : (
                  <div className="booking-login">
                    <p>Necesitas una cuenta para reservar y guardar el plan de la sesión.</p>
                    <Link
                      href={`/acceder?next=${encodeURIComponent(nextPath)}`}
                      className="btn btn-primary btn-block"
                    >
                      Entrar para reservar
                    </Link>
                    <Link href="/registro" className="btn btn-ghost btn-block">
                      Crear cuenta gratis
                    </Link>
                  </div>
                )}

                <div className="booking-trust">
                  <span>
                    <ShieldCheck size={14} /> Reembolso si el entrenador cancela
                  </span>
                  <span>
                    <Languages size={14} /> {trainer.languages.join(" · ")}
                  </span>
                </div>
              </div>

              <div className="verification-card">
                <BadgeCheck size={20} />
                <div>
                  <strong>Certificación comprobada</strong>
                  <p>
                    {trainer.federation}
                    <br />
                    Nº {trainer.certificationId}
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
