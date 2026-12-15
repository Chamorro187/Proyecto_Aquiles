import {
  Award,
  BadgeCheck,
  CircleAlert,
  Languages,
  MapPin,
  ShieldOff,
  Star,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { listAllTrainersAdmin } from "@/lib/data";
import { adminVerifyTrainerAction } from "@/app/actions/admin";
import { euro } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Entrenadores · Administración",
};

export default async function AdminTrainersPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const trainers = await listAllTrainersAdmin();
  const pending = trainers.filter((trainer) => !trainer.verified);
  const verified = trainers.filter((trainer) => trainer.verified);

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Administración · marketplace</p>
          <h1>Certificaciones.</h1>
          <p className="page-sub">
            Revisa la federación y el número de certificación antes de verificar. Un perfil sin
            verificar no aparece en el marketplace público ni acepta reservas.
          </p>
        </div>
      </header>

      {params.ok === "verificacion" && <div className="form-ok">Estado de verificación actualizado.</div>}
      {params.error && <div className="form-error">{params.error}</div>}

      {pending.length > 0 && (
        <section className="panel">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">Cola de revisión</p>
              <h2>Pendientes de verificar</h2>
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
                        <MapPin size={12} /> {trainer.federation}
                      </span>
                      <span>
                        <Award size={12} /> Nº {trainer.certificationId}
                      </span>
                    </div>
                  </div>
                  <p>{trainer.bio}</p>
                  <div className="admin-trainer-tags">
                    {trainer.specialties.map((specialty) => (
                      <span key={specialty}>{specialty}</span>
                    ))}
                    <span>
                      <Languages size={11} /> {trainer.languages.join(" · ")}
                    </span>
                    <span>{euro(trainer.priceCents)} / sesión</span>
                  </div>
                </div>
                <div className="admin-trainer-actions">
                  <span className="badge badge-pending">Sin verificar</span>
                  <form action={adminVerifyTrainerAction}>
                    <input type="hidden" name="trainerId" value={trainer.id} />
                    <input type="hidden" name="verified" value="1" />
                    <button type="submit" className="btn btn-primary btn-sm">
                      <BadgeCheck size={14} /> Verificar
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
            <h2>Perfiles verificados</h2>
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
                        {trainer.federation} · {trainer.certificationId}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="admin-trainer-stats">
                  <span>
                    <Star size={12} /> {trainer.rating.toFixed(1)} ({trainer.ratingCount})
                  </span>
                  <span>{euro(trainer.priceCents)}</span>
                  <span>{trainer.sessionsCount} sesiones</span>
                </div>
                <div className="admin-trainer-actions">
                  <span className="badge badge-verified">
                    <BadgeCheck size={11} /> Verificado
                  </span>
                  <form action={adminVerifyTrainerAction}>
                    <input type="hidden" name="trainerId" value={trainer.id} />
                    <input type="hidden" name="verified" value="0" />
                    <button type="submit" className="btn btn-danger btn-sm">
                      <ShieldOff size={14} /> Retirar
                    </button>
                  </form>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="small muted">Ningún perfil verificado.</p>
        )}
      </section>

      <div className="admin-demo-note">
        <CircleAlert size={18} />
        <div>
          <strong>Verificar no es un favor.</strong>
          <p>
            Retirar la verificación oculta el perfil del marketplace y bloquea reservas nuevas. Las
            reservas ya pagadas se gestionan manualmente desde pedidos.
          </p>
        </div>
      </div>
    </div>
  );
}
