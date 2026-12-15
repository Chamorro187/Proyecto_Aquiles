import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
  ChevronRight,
  CircleAlert,
  Flame,
  GraduationCap,
  LineChart,
  Plus,
  Ruler,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { requireUser, isPro, firstName } from "@/lib/auth";
import {
  getDashboard,
  listLessonProgress,
  listLessons,
} from "@/lib/data";
import { dateTime, dateLong, euro, modalityLabel, number, timeOnly } from "@/lib/format";
import { JumpChart } from "@/components/jump-chart";
import { analyzeJumpAction } from "@/app/actions/jumps";

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ bienvenida?: string; error?: string }>;
}) {
  const user = await requireUser("/app");
  const params = await searchParams;
  const [data, lessons, completed] = await Promise.all([
    getDashboard(user),
    listLessons(),
    listLessonProgress(user.id),
  ]);
  const { sessions, latest, analysis, bookings, quota } = data;
  const pro = isPro(user);
  const now = Date.now();

  const previousSame = latest
    ? sessions.slice(1).find((session) => session.modality === latest.modality)
    : null;
  const delta = latest && previousSame ? latest.heightCm - previousSame.heightCm : null;

  const bestStanding = sessions
    .filter((session) => session.modality === "standing")
    .reduce((max, session) => Math.max(max, session.heightCm), 0);
  const bestApproach = sessions
    .filter((session) => session.modality === "approach")
    .reduce((max, session) => Math.max(max, session.heightCm), 0);

  const last30 = sessions.filter((s) => now - new Date(s.measuredAt).getTime() <= 30 * 86_400_000);
  const prev30 = sessions.filter((s) => {
    const age = now - new Date(s.measuredAt).getTime();
    return age > 30 * 86_400_000 && age <= 60 * 86_400_000;
  });
  const avg = (items: { heightCm: number }[]) =>
    items.length ? items.reduce((sum, item) => sum + item.heightCm, 0) / items.length : null;
  const avgLast = avg(last30);
  const avgPrev = avg(prev30);
  const change30 = avgLast !== null && avgPrev !== null ? avgLast - avgPrev : null;

  const nextBooking = [...bookings]
    .filter((booking) => booking.status === "paid" && new Date(booking.scheduledAt).getTime() > now)
    .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))[0];

  const progress = lessons.length ? Math.round((completed.length / lessons.length) * 100) : 0;
  const hour = new Date().getHours();
  const greeting = hour < 13 ? "Buenos días" : hour < 20 ? "Buenas tardes" : "Buenas noches";

  return (
    <div className="page">
      {params.bienvenida && (
        <div className="form-ok dashboard-flash">
          Cuenta creada. Tu primer paso: mide un salto o revisa la biblioteca.
        </div>
      )}
      {params.error && <div className="form-error dashboard-flash">{params.error}</div>}

      <header className="page-head">
        <div>
          <p className="eyebrow">{greeting}, {firstName(user.fullName)}</p>
          <h1>Tu salto, en datos.</h1>
          <p className="page-sub">
            {latest
              ? `Último registro: ${modalityLabel(latest.modality).toLowerCase()} de ${number(latest.heightCm, 1)} cm el ${dateLong(latest.measuredAt)}.`
              : "Todavía no hay saltos. El primer registro tarda menos de cinco minutos."}
          </p>
        </div>
        <div className="page-actions">
          <Link href="/app/historial" className="btn btn-outline">
            Ver historial
          </Link>
          <Link href="/app/medir" className="btn btn-primary">
            <Plus size={16} /> Medir salto
          </Link>
        </div>
      </header>

      <section className="kpi-grid">
        <article className="kpi-card kpi-feature">
          <span className="kpi-label">
            <Ruler size={14} /> Último salto
          </span>
          <div className="kpi-value">
            {latest ? number(latest.heightCm, 1) : "—"}
            <small>cm</small>
          </div>
          <span className="kpi-foot">
            {latest ? (
              <>
                {modalityLabel(latest.modality)}
                {delta !== null && (
                  <em className={delta >= 0 ? "up" : "down"}>
                    {delta >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                    {delta >= 0 ? "+" : ""}
                    {number(delta, 1)} cm
                  </em>
                )}
              </>
            ) : (
              "Sin registros"
            )}
          </span>
        </article>

        <article className="kpi-card">
          <span className="kpi-label">
            <Flame size={14} /> Mejor marca
          </span>
          <div className="kpi-value">
            {sessions.length ? number(Math.max(bestStanding, bestApproach), 1) : "—"}
            <small>cm</small>
          </div>
          <span className="kpi-foot">
            Parado {bestStanding ? number(bestStanding, 1) : "—"} · carrera{" "}
            {bestApproach ? number(bestApproach, 1) : "—"}
          </span>
        </article>

        <article className="kpi-card">
          <span className="kpi-label">
            <LineChart size={14} /> Media 30 días
          </span>
          <div className="kpi-value">
            {avgLast !== null ? number(avgLast, 1) : "—"}
            <small>cm</small>
          </div>
          <span className="kpi-foot">
            {change30 !== null ? (
              <em className={change30 >= 0 ? "up" : "down"}>
                {change30 >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                {change30 >= 0 ? "+" : ""}
                {number(change30, 1)} cm vs. 30 días previos
              </em>
            ) : (
              "Aún sin periodo comparable"
            )}
          </span>
        </article>

        <article className="kpi-card">
          <span className="kpi-label">
            <Sparkles size={14} /> Análisis IA
          </span>
          <div className="kpi-value">
            {pro ? "∞" : quota.remaining}
            <small>{pro ? "ilimitados" : `de ${quota.limit}`}</small>
          </div>
          <span className="kpi-foot">
            {pro ? (
              <em className="up">
                <BadgeCheck size={13} /> Plan Pro activo
              </em>
            ) : (
              <Link href="/app/suscripcion" className="kpi-link">
                Ampliar a Pro <ChevronRight size={13} />
              </Link>
            )}
          </span>
        </article>
      </section>

      <div className="dashboard-grid">
        <section className="panel panel-chart">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">Progreso</p>
              <h2>Altura por sesión</h2>
            </div>
            <div className="chart-legend">
              <span>
                <i className="dot dot-accent" /> Carrerilla
              </span>
              <span>
                <i className="dot dot-blue" /> Parado
              </span>
            </div>
          </div>
          {sessions.length ? (
            <JumpChart sessions={sessions} />
          ) : (
            <div className="empty-inline">
              <Target size={28} strokeWidth={1.4} />
              <h3>Sin curva todavía</h3>
              <p>Mide dos saltos y la gráfica empieza a decir algo útil.</p>
              <Link href="/app/medir" className="btn btn-primary btn-sm">
                Medir salto
              </Link>
            </div>
          )}
          <div className="panel-foot">
            <span>
              {sessions.length} {sessions.length === 1 ? "registro" : "registros"} ·{" "}
              {sessions.filter((s) => s.modality === "approach").length} con carrerilla
            </span>
            <Link href="/app/progreso" className="panel-link">
              Análisis completo <ArrowRight size={14} />
            </Link>
          </div>
        </section>

        <section className="panel panel-analysis">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">Último análisis</p>
              <h2>{analysis ? "Diagnóstico" : "Pendiente"}</h2>
            </div>
            {analysis && (
              <div className="score-ring score-ring-sm" style={{ "--score": analysis.score } as React.CSSProperties}>
                <span>{analysis.score}</span>
                <small>/100</small>
              </div>
            )}
          </div>

          {analysis && latest ? (
            <>
              <p className="analysis-summary analysis-summary-sm">{analysis.summary}</p>
              <div className="dashboard-findings">
                {analysis.findings.slice(0, 2).map((finding, index) => (
                  <div key={index} className="mini-finding">
                    <span className={`finding-sev sev-${finding.severity}`}>{finding.severity}</span>
                    <div>
                      <strong>{finding.title}</strong>
                      <p>{finding.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="panel-foot">
                <span>{analysis.engine}</span>
                <Link href={`/app/sesiones/${latest.id}`} className="panel-link">
                  Leer entero <ArrowRight size={14} />
                </Link>
              </div>
            </>
          ) : latest ? (
            <div className="analysis-empty">
              <Sparkles size={26} strokeWidth={1.4} />
              <h3>El último salto no tiene análisis.</h3>
              <p>
                Se cruzarán altura, tiempo de vuelo y tu historial para priorizar tres correcciones.
              </p>
              <form action={analyzeJumpAction}>
                <input type="hidden" name="jumpId" value={latest.id} />
                <button type="submit" className="btn btn-primary btn-sm">
                  Analizar salto
                </button>
              </form>
              <span className="tiny muted">
                {pro ? "Pro: análisis ilimitados" : `Quedan ${quota.remaining} de ${quota.limit} este mes`}
              </span>
            </div>
          ) : (
            <div className="analysis-empty">
              <Sparkles size={26} strokeWidth={1.4} />
              <h3>Primero, un salto.</h3>
              <p>La herramienta necesita una medición para poder corregir algo concreto.</p>
              <Link href="/app/medir" className="btn btn-primary btn-sm">
                Medir salto
              </Link>
            </div>
          )}
        </section>
      </div>

      <div className="dashboard-lower">
        <section className="panel">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">Agenda</p>
              <h2>Próxima sesión</h2>
            </div>
            <CalendarCheck size={19} className="panel-icon" />
          </div>
          {nextBooking ? (
            <div className="booking-mini">
              <div className="booking-date">
                <b>{new Date(nextBooking.scheduledAt).getDate()}</b>
                <span>
                  {new Intl.DateTimeFormat("es-ES", { month: "short" })
                    .format(new Date(nextBooking.scheduledAt))
                    .replace(".", "")}
                </span>
              </div>
              <div className="booking-mini-copy">
                <strong>{nextBooking.trainerName ?? "Entrenador"}</strong>
                <span>
                  {dateTime(nextBooking.scheduledAt)} · {timeOnly(nextBooking.scheduledAt)}
                </span>
                <span className="tiny muted">Sesión de 60 min por videollamada</span>
              </div>
              <Link href="/app/reservas" className="btn btn-outline btn-sm">
                Gestionar
              </Link>
            </div>
          ) : (
            <div className="empty-inline empty-inline-row">
              <div>
                <h3>Sin sesiones próximas</h3>
                <p>Un entrenador certificado puede ver lo que el vídeo no te dice.</p>
              </div>
              <Link href="/app/entrenadores" className="btn btn-outline btn-sm">
                Ver entrenadores
              </Link>
            </div>
          )}
          {bookings.some((booking) => booking.status === "pending") && (
            <div className="pending-note">
              <CircleAlert size={15} />
              Tienes una reserva pendiente de pago.
              <Link href="/app/reservas">Completar</Link>
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">Biblioteca</p>
              <h2>Aprendizaje</h2>
            </div>
            <GraduationCap size={19} className="panel-icon" />
          </div>
          <div className="progress-block">
            <div className="progress-copy">
              <strong>{progress}% completado</strong>
              <span>
                {completed.length} de {lessons.length} lecciones
              </span>
            </div>
            <div className="progress-track">
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>
          <div className="next-lesson">
            {lessons
              .filter((lesson) => !completed.includes(lesson.slug))
              .slice(0, 2)
              .map((lesson) => (
                <Link key={lesson.slug} href={`/app/aprendizaje/${lesson.slug}`} className="next-lesson-row">
                  <span className="badge badge-soft">{lesson.level}</span>
                  <strong>{lesson.title}</strong>
                  <span className="tiny muted">{lesson.minutes} min</span>
                  <ChevronRight size={14} />
                </Link>
              ))}
            {lessons.every((lesson) => completed.includes(lesson.slug)) && (
              <p className="small muted">Biblioteca completada. Toca aplicar y volver a medir.</p>
            )}
          </div>
          <div className="panel-foot">
            <span>{lessons.length} lecciones por nivel</span>
            <Link href="/app/aprendizaje" className="panel-link">
              Abrir biblioteca <ArrowRight size={14} />
            </Link>
          </div>
        </section>
      </div>

      {user.role === "admin" && (
        <Link href="/app/admin" className="role-banner role-banner-admin">
          <ShieldCheck size={20} />
          <div>
            <strong>Vista de administración disponible</strong>
            <span>Usuarios, verificaciones, pedidos y moderación.</span>
          </div>
          <ArrowUpRight size={17} />
        </Link>
      )}
      {user.role === "trainer" && (
        <Link href="/app/entrenador" className="role-banner">
          <CalendarCheck size={20} />
          <div>
            <strong>Tu panel de entrenador</strong>
            <span>Reservas, sesiones cerradas y valoraciones.</span>
          </div>
          <ArrowUpRight size={17} />
        </Link>
      )}
      {!pro && (
        <section className="pro-strip">
          <div>
            <p className="eyebrow">Aquiles Pro</p>
            <h2>Análisis sin límite y comparativas completas.</h2>
            <p>9,90 € al mes. Cancela cuando quieras. Los primeros tres análisis siguen siendo gratis.</p>
          </div>
          <Link href="/app/suscripcion" className="btn btn-primary">
            Pasar a Pro <ArrowUpRight size={16} />
          </Link>
        </section>
      )}
    </div>
  );
}
