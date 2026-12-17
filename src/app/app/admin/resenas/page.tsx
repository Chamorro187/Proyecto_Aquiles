import { Eye, EyeOff, MessageSquare, Star, Undo2 } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { listAllReviewsAdmin } from "@/lib/data";
import { adminSetReviewStatusAction } from "@/app/actions/admin";
import { Stars } from "@/components/stars";
import { dateLong, initials, statusLabel } from "@/lib/format";
import { getT } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: `${t("Reseñas")} · ${t("Administración")}` };
}

const statusBadge: Record<string, string> = {
  published: "badge badge-verified",
  pending: "badge badge-pending",
  hidden: "badge badge-danger",
};

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { locale, t } = await getT();
  await requireAdmin();
  const params = await searchParams;
  const reviews = await listAllReviewsAdmin();
  const published = reviews.filter((review) => review.status === "published");
  const pending = reviews.filter((review) => review.status === "pending");
  const hidden = reviews.filter((review) => review.status === "hidden");
  const average = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">{t("Administración · moderación")}</p>
          <h1>{t("Reseñas.")}</h1>
          <p className="page-sub">
            {t(
              "Publicar, ocultar o devolver a revisión. Una reseña oculta deja de contar en la media del entrenador que la muestra el marketplace.",
            )}
          </p>
        </div>
      </header>

      {params.ok === "moderacion" && (
        <div className="form-ok">{t("Estado de la reseña actualizado.")}</div>
      )}
      {params.error && <div className="form-error">{params.error}</div>}

      <section className="admin-kpis">
        <article>
          <span>
            <Star size={14} /> {t("Media global")}
          </span>
          <strong>{average.toFixed(1)}</strong>
          <em>{t("{n} reseñas totales", { n: reviews.length })}</em>
        </article>
        <article>
          <span>
            <MessageSquare size={14} /> {t("Publicadas")}
          </span>
          <strong>{published.length}</strong>
          <em>{t("visibles en el marketplace")}</em>
        </article>
        <article>
          <span>
            <Eye size={14} /> {t("En revisión")}
          </span>
          <strong>{pending.length}</strong>
          <em>{t("pendientes de decisión")}</em>
        </article>
        <article>
          <span>
            <EyeOff size={14} /> {t("Ocultas")}
          </span>
          <strong>{hidden.length}</strong>
          <em>{t("fuera de la media pública")}</em>
        </article>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="panel-kicker">{t("Cola completa")}</p>
            <h2>{t("Todas las reseñas")}</h2>
          </div>
          <span className="badge badge-soft">{reviews.length}</span>
        </div>

        {reviews.length === 0 ? (
          <p className="small muted">{t("Sin reseñas registradas.")}</p>
        ) : (
          <div className="admin-review-list">
            {reviews.map((review) => (
              <article key={review.id} className={`admin-review-row status-${review.status}`}>
                <div className="admin-review-head">
                  <span className="avatar avatar-sm">{initials(review.playerName)}</span>
                  <div className="admin-review-id">
                    <strong>{review.playerName}</strong>
                    <span>
                      {dateLong(review.createdAt, locale)} · {t("reserva {ref}", { ref: `${review.bookingId.slice(0, 8)}…` })}
                    </span>
                  </div>
                  <Stars value={review.rating} size={13} />
                  <span className={statusBadge[review.status] ?? "badge"}>{statusLabel(review.status, locale)}</span>
                </div>
                <p className="admin-review-comment">{t(review.comment)}</p>
                <div className="admin-review-actions">
                  <form action={adminSetReviewStatusAction}>
                    <input type="hidden" name="reviewId" value={review.id} />
                    <input type="hidden" name="status" value="published" />
                    <button
                      type="submit"
                      className="btn btn-outline btn-xs"
                      disabled={review.status === "published"}
                    >
                      <Eye size={12} /> {t("Publicar")}
                    </button>
                  </form>
                  <form action={adminSetReviewStatusAction}>
                    <input type="hidden" name="reviewId" value={review.id} />
                    <input type="hidden" name="status" value="pending" />
                    <button
                      type="submit"
                      className="btn btn-outline btn-xs"
                      disabled={review.status === "pending"}
                    >
                      <Undo2 size={12} /> {t("Revisar")}
                    </button>
                  </form>
                  <form action={adminSetReviewStatusAction}>
                    <input type="hidden" name="reviewId" value={review.id} />
                    <input type="hidden" name="status" value="hidden" />
                    <button
                      type="submit"
                      className="btn btn-danger btn-xs"
                      disabled={review.status === "hidden"}
                    >
                      <EyeOff size={12} /> {t("Ocultar")}
                    </button>
                  </form>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
