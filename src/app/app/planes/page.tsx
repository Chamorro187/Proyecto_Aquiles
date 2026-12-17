import Link from "next/link";
import { ArrowRight, CalendarRange, ChevronRight, Target } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { listPlanProgress, listPlans } from "@/lib/data";
import { getT } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("Planes de entrenamiento") };
}

export default async function PlansPage() {
  const { t } = await getT();
  const user = await requireUser("/app/planes");
  const plans = await listPlans();
  const progress = await Promise.all(
    plans.map(async (plan) => ({
      slug: plan.slug,
      weeks: await listPlanProgress(user.id, plan.slug),
    })),
  );
  const progressMap = new Map(progress.map((item) => [item.slug, item.weeks]));

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">{t("Programas")}</p>
          <h1>{t("Un plan que se puede seguir.")}</h1>
          <p className="page-sub">
            {t(
              "Bloques de cuatro a ocho semanas con tres sesiones semanales. Marca la semana al terminarla y el plan avanza. Sin PDFs de cuarenta páginas.",
            )}
          </p>
        </div>
        <div className="page-actions">
          <Link href="/app/aprendizaje" className="btn btn-outline">
            {t("Biblioteca")}
          </Link>
          <Link href="/app/medir" className="btn btn-primary">
            {t("Medir salto")}
          </Link>
        </div>
      </header>

      <div className="plan-grid">
        {plans.map((plan, index) => {
          const done = progressMap.get(plan.slug) ?? [];
          const percent = Math.round((done.length / plan.weeks) * 100);
          return (
            <article key={plan.slug} className="plan-card">
              <div className="plan-card-top">
                <span className="plan-number">{String(index + 1).padStart(2, "0")}</span>
                <div className="plan-badges">
                  <span className="badge badge-soft">{t(plan.level)}</span>
                  <span className="badge badge-soft">
                    <CalendarRange size={11} /> {t("{n} semanas", { n: plan.weeks })}
                  </span>
                </div>
              </div>
              <h3>{t(plan.title)}</h3>
              <p className="plan-goal">
                <Target size={14} /> {t(plan.goal)}
              </p>
              <p className="plan-summary">{t(plan.summary)}</p>

              <div className="plan-progress">
                <div className="progress-copy">
                  <span>
                    {t("Semana {current} de {total}", {
                      current: Math.min(done.length + 1, plan.weeks),
                      total: plan.weeks,
                    })}
                  </span>
                  <strong>{percent}%</strong>
                </div>
                <div className="progress-track">
                  <span style={{ width: `${percent}%` }} />
                </div>
              </div>

              <div className="plan-card-foot">
                <span className="tiny muted">{t("3 sesiones por semana")}</span>
                <Link href={`/app/planes/${plan.slug}`} className="btn btn-outline btn-sm">
                  {t("Abrir plan")} <ArrowRight size={14} />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      <div className="library-note">
        <Target size={22} />
        <div>
          <strong>{t("Un plan no es una promesa.")}</strong>
          <p>
            {t(
              "Los bloques están pensados para deportistas que ya pueden entrenar sin dolor. Si vienes de una lesión, el plan de vuelta segura empieza suave y sube por criterios, no por calendario.",
            )}
          </p>
        </div>
      </div>

      <div className="plan-cross">
        <div>
          <p className="eyebrow">{t("¿No sabes cuál elegir?")}</p>
          <h2>{t("El historial te dice dónde estás.")}</h2>
          <p>
            {t(
              "Si tu salto parado está por debajo de 40 cm, empieza por Primeros 50. Si ya pasas de 50 con carrerilla, el bloque de ocho semanas es el siguiente escalón.",
            )}
          </p>
        </div>
        <Link href="/app/progreso" className="btn btn-dark">
          {t("Ver mi progreso")} <ChevronRight size={15} />
        </Link>
      </div>
    </div>
  );
}
