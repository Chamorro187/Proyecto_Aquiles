import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CircleAlert,
  CreditCard,
  MessageSquare,
  ReceiptText,
  RefreshCcw,
  ShieldCheck,
  UserCog,
  Users,
  Wifi,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import {
  getAdminStats,
  listAllOrdersAdmin,
  listAllReviewsAdmin,
  listAllTrainersAdmin,
  listAllUsers,
  listLoginEvents,
} from "@/lib/data";
import { adminResetDemoAction } from "@/app/actions/admin";
import { isDemoMode } from "@/lib/env";
import { dateLong, euro, loginMethodLabel, statusLabel, timeAgo } from "@/lib/format";
import { getT } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("Administración") };
}

export default async function AdminPage() {
  const { locale, t } = await getT();
  await requireAdmin();
  const [stats, orders, trainers, reviews, users, events] = await Promise.all([
    getAdminStats(),
    listAllOrdersAdmin(),
    listAllTrainersAdmin(),
    listAllReviewsAdmin(),
    listAllUsers(),
    listLoginEvents(12),
  ]);

  const onlineSince = Date.now() - 5 * 60_000;
  const onlineUsers = users
    .filter((user) => user.lastSeenAt && new Date(user.lastSeenAt).getTime() >= onlineSince)
    .sort((a, b) => (b.lastSeenAt ?? "").localeCompare(a.lastSeenAt ?? ""));
  const recentLogins = events.slice(0, 8);
  const pendingTrainers = trainers.filter((trainer) => !trainer.verified);
  const pendingReviews = reviews.filter((review) => review.status === "pending");
  const recentOrders = orders.slice(0, 5);
  const demo = isDemoMode();

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">{t("Administración")}</p>
          <h1>{t("Control de la plataforma.")}</h1>
          <p className="page-sub">
            {t(
              "Usuarios, certificaciones, pedidos y moderación. Cada acción queda registrada en la base de datos.",
            )}
          </p>
        </div>
        <div className="page-actions">
          {demo && (
            <form action={adminResetDemoAction}>
              <button type="submit" className="btn btn-outline">
                <RefreshCcw size={15} /> {t("Reiniciar demo")}
              </button>
            </form>
          )}
        </div>
      </header>

      <section className="admin-kpis">
        <article>
          <span>
            <Users size={14} /> {t("Usuarios")}
          </span>
          <strong>{stats.users}</strong>
          <em>
            {t("{players} jugadores · {online} en línea", {
              players: stats.players,
              online: onlineUsers.length,
            })}
          </em>
        </article>
        <article>
          <span>
            <BadgeCheck size={14} /> {t("Entrenadores")}
          </span>
          <strong>{stats.trainers}</strong>
          <em>{t("{n} por verificar", { n: pendingTrainers.length })}</em>
        </article>
        <article>
          <span>
            <ReceiptText size={14} /> {t("Ingresos")}
          </span>
          <strong>{euro(stats.revenueCents, locale)}</strong>
          <em>{t("{n} reservas", { n: stats.bookings })}</em>
        </article>
        <article>
          <span>
            <MessageSquare size={14} /> {t("Moderación")}
          </span>
          <strong>{pendingReviews.length}</strong>
          <em>{t("reseñas pendientes")}</em>
        </article>
      </section>

      <div className="admin-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">{t("Accesos")}</p>
              <h2>{t("Áreas de gestión")}</h2>
            </div>
            <ShieldCheck size={19} className="panel-icon" />
          </div>
          <div className="admin-links">
            <Link href="/app/admin/usuarios">
              <UserCog size={18} />
              <div>
                <strong>{t("Usuarios y roles")}</strong>
                <span>{t("Cambiar rol, suspender cuentas, revisar altas.")}</span>
              </div>
              <ArrowRight size={15} />
            </Link>
            <Link href="/app/admin/entrenadores">
              <BadgeCheck size={18} />
              <div>
                <strong>{t("Certificaciones")}</strong>
                <span>{t("Verificar o retirar perfiles del marketplace.")}</span>
              </div>
              <ArrowRight size={15} />
            </Link>
            <Link href="/app/admin/pedidos">
              <CreditCard size={18} />
              <div>
                <strong>{t("Pedidos y reservas")}</strong>
                <span>{t("Estados de pago, cierre de sesión y reembolsos.")}</span>
              </div>
              <ArrowRight size={15} />
            </Link>
            <Link href="/app/admin/resenas">
              <MessageSquare size={18} />
              <div>
                <strong>{t("Reseñas")}</strong>
                <span>{t("Publicar, ocultar o devolver a revisión.")}</span>
              </div>
              <ArrowRight size={15} />
            </Link>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">{t("Actividad")}</p>
              <h2>{t("Últimos pedidos")}</h2>
            </div>
            <Link href="/app/admin/pedidos" className="panel-link">
              {t("Ver todos")} <ArrowRight size={14} />
            </Link>
          </div>
          {recentOrders.length ? (
            <div className="admin-activity">
              {recentOrders.map((order) => (
                <div key={order.id} className="admin-activity-row">
                  <span className={`activity-dot ${order.status === "paid" ? "ok" : order.status === "refunded" ? "danger" : ""}`} />
                  <div>
                    <strong>{order.userName ?? t("Usuario")}</strong>
                    <span>
                      {order.kind === "pro" ? "Aquiles Pro" : t("Sesión")} · {dateLong(order.createdAt, locale)}
                    </span>
                  </div>
                  <div className="admin-activity-right">
                    <b>{euro(order.amountCents, locale)}</b>
                    <span>{statusLabel(order.status, locale)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="small muted">{t("Sin pedidos todavía.")}</p>
          )}
        </section>
      </div>

      <div className="admin-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">{t("Accesos")}</p>
              <h2>{t("Quién ha entrado")}</h2>
            </div>
            <Link href="/app/admin/usuarios" className="panel-link">
              {t("Ver usuarios")} <ArrowRight size={14} />
            </Link>
          </div>
          {recentLogins.length ? (
            <div className="admin-activity">
              {recentLogins.map((event) => (
                <div key={event.id} className="admin-activity-row">
                  <span className={`activity-dot ${event.method === "google" ? "ok" : ""}`} />
                  <div>
                    <strong>{event.fullName}</strong>
                    <span>
                      {event.email} · {loginMethodLabel(event.method, locale)}
                    </span>
                  </div>
                  <div className="admin-activity-right">
                    <b>{timeAgo(event.at, locale)}</b>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="small muted">{t("Sin accesos registrados todavía.")}</p>
          )}
          <p className="tiny muted access-foot">{t("Se guardan los últimos 300 accesos correctos.")}</p>
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">{t("Presencia")}</p>
              <h2>{t("En línea ahora")}</h2>
            </div>
            <Wifi size={19} className="panel-icon" />
          </div>
          {onlineUsers.length ? (
            <div className="admin-activity">
              {onlineUsers.map((member) => (
                <div key={member.id} className="admin-activity-row">
                  <span className="activity-dot ok" />
                  <div>
                    <strong>{member.fullName}</strong>
                    <span>
                      {member.email} · {statusLabel(member.role, locale)}
                    </span>
                  </div>
                  <div className="admin-activity-right">
                    <span>{member.lastSeenAt ? timeAgo(member.lastSeenAt, locale) : ""}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="small muted">{t("Nadie conectado en este momento.")}</p>
          )}
          <p className="tiny muted access-foot">{t("En línea = actividad en los últimos 5 minutos.")}</p>
        </section>
      </div>

      <div className="admin-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">{t("Pendientes")}</p>
              <h2>{t("Certificaciones por revisar")}</h2>
            </div>
            <span className="badge badge-pending">{pendingTrainers.length}</span>
          </div>
          {pendingTrainers.length ? (
            <div className="admin-pending-list">
              {pendingTrainers.map((trainer) => (
                <div key={trainer.id}>
                  <div>
                    <strong>{trainer.displayName}</strong>
                    <span>
                      {t(trainer.federation)} · {trainer.certificationId}
                    </span>
                  </div>
                  <Link href="/app/admin/entrenadores" className="btn btn-outline btn-sm">
                    {t("Revisar")}
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <p className="small muted">{t("Todo verificado. Nada pendiente.")}</p>
          )}
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">{t("Moderación")}</p>
              <h2>{t("Reseñas en cola")}</h2>
            </div>
            <Link href="/app/admin/resenas" className="panel-link">
              {t("Abrir")} <ArrowRight size={14} />
            </Link>
          </div>
          {pendingReviews.length ? (
            <div className="admin-pending-list">
              {pendingReviews.slice(0, 4).map((review) => (
                <div key={review.id}>
                  <div>
                    <strong>{review.playerName} → {review.rating}★</strong>
                    <span>{t(review.comment).slice(0, 90)}…</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="small muted">{t("Sin reseñas pendientes de moderación.")}</p>
          )}
        </section>
      </div>

      {demo && (
        <div className="admin-demo-note">
          <CircleAlert size={18} />
          <div>
            <strong>{t("Estás en modo demo.")}</strong>
            <p>
              {t(
                "Los datos viven en .data/demo-db.json. El botón de reinicio devuelve la base al estado sembrado y cierra la sesión. En Supabase real este botón no aparece.",
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
