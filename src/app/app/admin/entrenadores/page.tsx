import {
  Award,
  BadgeCheck,
  CircleAlert,
  FileText,
  Languages,
  MapPin,
  ShieldOff,
  Star,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { listAllTrainersAdmin } from "@/lib/data";
import { adminVerifyTrainerAction } from "@/app/actions/admin";
import { trainerHasCertification } from "@/lib/certifications";
import { euro } from "@/lib/format";
import { getT } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: `${t("Entrenadores")} · ${t("Administración")}` };
}

export default async function AdminTrainersPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { locale, t } = await getT();
  await requireAdmin();
  const params = await searchParams;
  const trainers = await listAllTrainersAdmin();
  const titleChecks = await Promise.all(
    trainers.map(async (trainer) => [trainer.id, await trainerHasCertification(trainer)] as const),
  );
  const withTitle = new Set(titleChecks.filter(([, has]) => has).map(([id]) => id));
  const pending = trainers.filter((trainer) => !trainer.verified);
  const verified = trainers.filter((trainer) => trainer.verified);

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">{t("Administración · marketplace")}</p>
          <h1>{t("Certificaciones.")}</h1>
          <p className="page-sub">
            {t(
              "Revisa el título subido, la federación y el número de certificación antes de verificar. Un perfil sin verificar no aparece en el marketplace público ni acepta reservas.",
            )}
          </p>
        </div>
      </header>

      {params.ok === "verificacion" && (
        <div className="form-ok">{t("Estado de verificación actualizado.")}</div>
      )}
      {params.error && <div className="form-error">{params.error}</div>}

      {pending.length > 0 && (
        <section className="panel">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">{t("Cola de revisión")}</p>
              <h2>{t("Pendientes de verificar")}</h2>
            </div>
            <span className="badge badge-pending">{pending.length}</span>
          </div>
          <div className="admin-trainer-list">
            {pending.map((trainer) => (
              <article key={trainer.id} className="admin-trainer-row">
                <div className="admin-trainer-main">
                  <div className="admin-trainer-id">
                    <span className="avatar">{trainer.displayName.slice(0, 2).toUpperCase()}</span>
                    <div>
                      <strong>{trainer.displayName}</strong>
                      <span>
                        <MapPin size={12} /> {t(trainer.federation)}
                      </span>
                      <span>
                        <Award size={12} /> {t("Nº {id}", { id: trainer.certificationId })}
                      </span>
                    </div>
                  </div>
                  <p>{t(trainer.bio)}</p>
                  <div className="admin-trainer-tags">
                    {trainer.specialties.map((specialty) => (
                      <span key={specialty}>{t(specialty)}</span>
                    ))}
                    <span>
                      <Languages size={11} /> {trainer.languages.map((language) => t(language)).join(" · ")}
                    </span>
                    <span>
                      {euro(trainer.priceCents, locale)} / {t("sesión")}
                    </span>
                  </div>
                </div>
                <div className="admin-trainer-actions">
                  {withTitle.has(trainer.id) ? (
                    <a
                      href={`/api/certificaciones/${trainer.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline btn-sm"
                    >
                      <FileText size={14} /> {t("Ver título")}
                    </a>
                  ) : (
                    <span className="badge badge-danger">{t("Sin título")}</span>
                  )}
                  <span className="badge badge-pending">{t("Sin verificar")}</span>
                  <form action={adminVerifyTrainerAction}>
                    <input type="hidden" name="trainerId" value={trainer.id} />
                    <input type="hidden" name="verified" value="1" />
                    <button type="submit" className="btn btn-primary btn-sm">
                      <BadgeCheck size={14} /> {t("Verificar")}
                    </button>
                  </form>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="panel-kicker">Marketplace</p>
            <h2>{t("Perfiles verificados")}</h2>
          </div>
          <span className="badge badge-verified">{verified.length}</span>
        </div>
        {verified.length ? (
          <div className="admin-trainer-list">
            {verified.map((trainer) => (
              <article key={trainer.id} className="admin-trainer-row compact">
                <div className="admin-trainer-main">
                  <div className="admin-trainer-id">
                    <span className="avatar">{trainer.displayName.slice(0, 2).toUpperCase()}</span>
                    <div>
                      <strong>{trainer.displayName}</strong>
                      <span>
                        {t(trainer.federation)} · {trainer.certificationId}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="admin-trainer-stats">
                  <span>
                    <Star size={12} /> {trainer.rating.toFixed(1)} ({trainer.ratingCount})
                  </span>
                  <span>{euro(trainer.priceCents, locale)}</span>
                  <span>{t("{n} sesiones", { n: trainer.sessionsCount })}</span>
                </div>
                <div className="admin-trainer-actions">
                  {withTitle.has(trainer.id) && (
                    <a
                      href={`/api/certificaciones/${trainer.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-ghost btn-sm"
                    >
                      <FileText size={14} /> {t("Ver título")}
                    </a>
                  )}
                  <span className="badge badge-verified">
                    <BadgeCheck size={11} /> {t("Verificado")}
                  </span>
                  <form action={adminVerifyTrainerAction}>
                    <input type="hidden" name="trainerId" value={trainer.id} />
                    <input type="hidden" name="verified" value="0" />
                    <button type="submit" className="btn btn-danger btn-sm">
                      <ShieldOff size={14} /> {t("Retirar")}
                    </button>
                  </form>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="small muted">{t("Ningún perfil verificado.")}</p>
        )}
      </section>

      <div className="admin-demo-note">
        <CircleAlert size={18} />
        <div>
          <strong>{t("Verificar no es un favor.")}</strong>
          <p>
            {t(
              "Retirar la verificación oculta el perfil del marketplace y bloquea reservas nuevas. Las reservas ya pagadas se gestionan manualmente desde pedidos.",
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
