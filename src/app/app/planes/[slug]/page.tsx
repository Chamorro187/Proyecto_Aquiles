import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarRange,
  Check,
  CircleCheck,
  Clock,
  Dumbbell,
  Target,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getPlan, listPlanProgress } from "@/lib/data";
import { togglePlanWeekAction } from "@/app/actions/learning";
import { getT } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { t } = await getT();
  const { slug } = await params;
  const plan = await getPlan(slug);
  return {
    title: plan ? t(plan.title) : t("Plan"),
    description: plan ? t(plan.summary) : undefined,
  };
}

export default async function PlanDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { t } = await getT();
  const { slug } = await params;
  const user = await requireUser(`/app/planes/${slug}`);
  const [plan, done] = await Promise.all([getPlan(slug), listPlanProgress(user.id, slug)]);
  if (!plan) notFound();

  const completed = new Set(done);
  const percent = Math.round((completed.size / plan.weeks) * 100);
  const currentWeek = plan.weeksData.find((week) => !completed.has(week.week)) ?? plan.weeksData[plan.weeksData.length - 1];
  const redirectTo = `/app/planes/${plan.slug}`;

  return (
    <div className="page">
      <div className="session-top">
        <Link href="/app/planes" className="back-link">
          <ArrowLeft size={15} /> {t("Todos los planes")}
        </Link>
        <span className="badge badge-soft">{t(plan.level)}</span>
      </div>

      <header className="plan-hero">
        <div>
          <p className="eyebrow">{t("Programa de {n} semanas", { n: plan.weeks })}</p>
          <h1>{t(plan.title)}</h1>
          <p className="plan-hero-goal">
            <Target size={16} /> {t(plan.goal)}
          </p>
          <p className="plan-hero-summary">{t(plan.summary)}</p>
        </div>
        <div className="plan-hero-progress">
          <div className="plan-ring" style={{ "--progress": percent } as React.CSSProperties}>
            <span>{percent}%</span>
            <small>{t("completado")}</small>
          </div>
          <div className="plan-hero-meta">
            <span>
              <CalendarRange size={14} /> {t("{n} semanas", { n: plan.weeks })}
            </span>
            <span>
              <Dumbbell size={14} /> {t("3 sesiones/semana")}
            </span>
            <span>
              <Clock size={14} /> {t("45–60 min por sesión")}
            </span>
          </div>
        </div>
      </header>

      <div className="plan-layout">
        <div className="plan-weeks">
          {plan.weeksData.map((week) => {
            const doneWeek = completed.has(week.week);
            const isCurrent = currentWeek?.week === week.week;
            return (
              <section key={week.week} className={`week-card${doneWeek ? " done" : ""}${isCurrent ? " current" : ""}`}>
                <div className="week-head">
                  <div className="week-title">
                    <span className="week-number">{String(week.week).padStart(2, "0")}</span>
                    <div>
                      <strong>{t("Semana {n}", { n: week.week })}</strong>
                      <span>{t(week.focus)}</span>
                    </div>
                  </div>
                  <div className="week-status">
                    {isCurrent && !doneWeek && <span className="badge badge-accent">{t("Toca esta semana")}</span>}
                    {doneWeek && (
                      <span className="badge badge-verified">
                        <CircleCheck size={11} /> {t("Completada")}
                      </span>
                    )}
                  </div>
                </div>

                <div className="week-sessions">
                  {week.sessions.map((session) => (
                    <article key={`${week.week}-${session.day}`} className="week-session">
                      <span className="week-day">{t(session.day)}</span>
                      <div>
                        <strong>{t(session.title)}</strong>
                        <p>{t(session.detail)}</p>
                      </div>
                    </article>
                  ))}
                </div>

                <form action={togglePlanWeekAction} className="week-action">
                  <input type="hidden" name="slug" value={plan.slug} />
                  <input type="hidden" name="week" value={week.week} />
                  <input type="hidden" name="redirectTo" value={redirectTo} />
                  <button type="submit" className={`btn btn-sm ${doneWeek ? "btn-outline" : "btn-primary"}`}>
                    {doneWeek ? (
                      <>
                        <Check size={14} /> {t("Desmarcar semana")}
                      </>
                    ) : (
                      <>
                        <Check size={14} /> {t("Marcar semana completada")}
                      </>
                    )}
                  </button>
                </form>
              </section>
            );
          })}
        </div>

        <aside className="plan-aside">
          <div className="panel">
            <div className="panel-head">
              <div>
                <p className="panel-kicker">{t("Cómo usarlo")}</p>
                <h2>{t("Reglas del bloque")}</h2>
              </div>
            </div>
            <ul className="plan-rules">
              <li>
                <span>01</span>
                <p>{t("No adelantes semanas aunque te sientas bien. La progresión está en el orden.")}</p>
              </li>
              <li>
                <span>02</span>
                <p>{t("Mide un salto al final de cada semana. Si baja 3 cm, repite la semana.")}</p>
              </li>
              <li>
                <span>03</span>
                <p>{t("Si aparece dolor que dura más de 48 h, para la parte de saltos y consulta.")}</p>
              </li>
              <li>
                <span>04</span>
                <p>{t("La técnica va antes que el volumen. Una serie bien hecha vale más que tres malas.")}</p>
              </li>
            </ul>
          </div>

          <div className="panel plan-next">
            <div className="panel-head">
              <div>
                <p className="panel-kicker">{t("Semana actual")}</p>
                <h2>{currentWeek ? t("Semana {n}", { n: currentWeek.week }) : t("Plan terminado")}</h2>
              </div>
            </div>
            {currentWeek && (
              <>
                <p className="small muted">{t(currentWeek.focus)}</p>
                <ul className="plan-next-list">
                  {currentWeek.sessions.map((session) => (
                    <li key={session.day}>
                      <strong>{t(session.day)}</strong>
                      <span>{t(session.title)}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <Link href="/app/medir" className="btn btn-primary btn-block">
              {t("Medir el test semanal")}
            </Link>
          </div>

          <div className="panel">
            <div className="panel-head">
              <div>
                <p className="panel-kicker">{t("Apoyo")}</p>
                <h2>{t("Lecciones clave")}</h2>
              </div>
            </div>
            <div className="plan-lessons">
              <Link href="/app/aprendizaje/geometria-del-salto">
                {t("La geometría del salto")} <span>8 min</span>
              </Link>
              <Link href="/app/aprendizaje/aterrizaje-sin-ruido">
                {t("Aterrizaje sin ruido")} <span>10 min</span>
              </Link>
              <Link href="/app/aprendizaje/pliometria-sin-castigo">
                {t("Pliometría sin castigo")} <span>14 min</span>
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
