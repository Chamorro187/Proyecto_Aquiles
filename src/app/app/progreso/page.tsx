import Link from "next/link";
import {
  Award,
  CalendarRange,
  Flame,
  LineChart,
  Ruler,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getAnalysis, listUserJumps } from "@/lib/data";
import { JumpChart } from "@/components/jump-chart";
import { dateShort, modalityLabel, number } from "@/lib/format";
import { jumpPercentile } from "@/lib/measurement";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Progreso",
};

function daysBetween(a: string, b: string): number {
  return Math.max(1, Math.round((new Date(a).getTime() - new Date(b).getTime()) / 86_400_000));
}

export default async function ProgressPage() {
  const user = await requireUser("/app/progreso");
  const sessions = [...(await listUserJumps(user.id))].sort(
    (a, b) => new Date(a.measuredAt).getTime() - new Date(b.measuredAt).getTime(),
  );

  const analyzed = new Set<string>();
  await Promise.all(
    sessions.map(async (session) => {
      const analysis = await getAnalysis(session.id);
      if (analysis) analyzed.add(session.id);
    }),
  );

  const byModality = (modality: "standing" | "approach") =>
    sessions.filter((session) => session.modality === modality);
  const standing = byModality("standing");
  const approach = byModality("approach");

  const best = (items: typeof sessions) => (items.length ? Math.max(...items.map((item) => item.heightCm)) : null);
  const bestStanding = best(standing);
  const bestApproach = best(approach);

  const gain = (items: typeof sessions) => {
    if (items.length < 2) return null;
    return items[items.length - 1].heightCm - items[0].heightCm;
  };
  const gainStanding = gain(standing);
  const gainApproach = gain(approach);

  const inLast30 = sessions.filter(
    (session) => Date.now() - new Date(session.measuredAt).getTime() <= 30 * 86_400_000,
  );
  const previous30 = sessions.filter((session) => {
    const age = Date.now() - new Date(session.measuredAt).getTime();
    return age > 30 * 86_400_000 && age <= 60 * 86_400_000;
  });
  const avg = (items: typeof sessions) =>
    items.length ? items.reduce((sum, item) => sum + item.heightCm, 0) / items.length : null;
  const avg30 = avg(inLast30);
  const avgPrev = avg(previous30);

  const personalBests = [
    ...standing
      .slice()
      .sort((a, b) => b.heightCm - a.heightCm)
      .slice(0, 1)
      .map((session) => ({ ...session, kind: "Salto parado" })),
    ...approach
      .slice()
      .sort((a, b) => b.heightCm - a.heightCm)
      .slice(0, 1)
      .map((session) => ({ ...session, kind: "Con carrerilla" })),
  ];

  const first = sessions[0] ?? null;
  const last = sessions[sessions.length - 1] ?? null;
  const spanDays = first && last ? daysBetween(last.measuredAt, first.measuredAt) : 0;

  const months = new Map<string, { count: number; sum: number }>();
  for (const session of sessions) {
    const key = session.measuredAt.slice(0, 7);
    const entry = months.get(key) ?? { count: 0, sum: 0 };
    entry.count += 1;
    entry.sum += session.heightCm;
    months.set(key, entry);
  }
  const monthly = [...months.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-6);

  if (sessions.length === 0) {
    return (
      <div className="page">
        <header className="page-head">
          <div>
            <p className="eyebrow">Progreso</p>
            <h1>Sin datos no hay tendencia.</h1>
            <p className="page-sub">
              Mide tu primer salto y esta pantalla empieza a trabajar: medias, mejores marcas y
              evolución por modalidad.
            </p>
          </div>
          <div className="page-actions">
            <Link href="/app/medir" className="btn btn-primary">
              Medir mi primer salto
            </Link>
          </div>
        </header>
        <div className="empty-state">
          <Ruler size={30} strokeWidth={1.4} />
          <h3>El progreso empieza con una medida.</h3>
          <p>Tres saltos en dos semanas bastan para ver si el trabajo está funcionando.</p>
          <Link href="/app/medir" className="btn btn-primary">
            Ir al estudio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Progreso</p>
          <h1>La curva, sin adornos.</h1>
          <p className="page-sub">
            {sessions.length} registros en {spanDays || 1} días. Comparativas por modalidad, mejores
            marcas y volumen mensual.
          </p>
        </div>
        <div className="page-actions">
          <Link href="/app/historial" className="btn btn-outline">
            Ver historial
          </Link>
          <Link href="/app/medir" className="btn btn-primary">
            Nuevo salto
          </Link>
        </div>
      </header>

      <section className="progress-kpis">
        <article className="progress-kpi">
          <span>
            <Flame size={14} /> Mejor parado
          </span>
          <strong>{bestStanding ? number(bestStanding, 1) : "—"}<small>cm</small></strong>
          <em className={gainStanding !== null && gainStanding >= 0 ? "up" : "down"}>
            {gainStanding !== null ? (
              <>
                {gainStanding >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                {gainStanding >= 0 ? "+" : ""}
                {number(gainStanding, 1)} cm desde el primero
              </>
            ) : (
              "Necesitas dos registros"
            )}
          </em>
        </article>
        <article className="progress-kpi">
          <span>
            <Flame size={14} /> Mejor con carrerilla
          </span>
          <strong>{bestApproach ? number(bestApproach, 1) : "—"}<small>cm</small></strong>
          <em className={gainApproach !== null && gainApproach >= 0 ? "up" : "down"}>
            {gainApproach !== null ? (
              <>
                {gainApproach >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                {gainApproach >= 0 ? "+" : ""}
                {number(gainApproach, 1)} cm desde el primero
              </>
            ) : (
              "Necesitas dos registros"
            )}
          </em>
        </article>
        <article className="progress-kpi">
          <span>
            <LineChart size={14} /> Media 30 días
          </span>
          <strong>{avg30 !== null ? number(avg30, 1) : "—"}<small>cm</small></strong>
          <em className={avg30 !== null && avgPrev !== null && avg30 >= avgPrev ? "up" : ""}>
            {avg30 !== null && avgPrev !== null
              ? `${avg30 >= avgPrev ? "+" : ""}${number(avg30 - avgPrev, 1)} cm vs. 30 días previos`
              : "Sin periodo comparable"}
          </em>
        </article>
        <article className="progress-kpi">
          <span>
            <Sparkles size={14} /> Análisis realizados
          </span>
          <strong>{analyzed.size}<small>de {sessions.length}</small></strong>
          <em>{sessions.length - analyzed.size} saltos sin diagnóstico</em>
        </article>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="panel-kicker">Tendencia completa</p>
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
        <JumpChart sessions={sessions} height={280} />
        <div className="panel-foot">
          <span>
            Primer registro: {first ? dateShort(first.measuredAt) : "—"} · Último:{" "}
            {last ? dateShort(last.measuredAt) : "—"}
          </span>
          <span>{sessions.length} saltos</span>
        </div>
      </section>

      <div className="progress-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">Récords</p>
              <h2>Mejores marcas</h2>
            </div>
            <Award size={19} className="panel-icon" />
          </div>
          <div className="pb-list">
            {personalBests.map((pb) => (
              <Link key={pb.id} href={`/app/sesiones/${pb.id}`} className="pb-row">
                <div>
                  <span className="badge badge-soft">{pb.kind}</span>
                  <strong>{number(pb.heightCm, 1)} cm</strong>
                </div>
                <div>
                  <span>{dateShort(pb.measuredAt)}</span>
                  <em>percentil {jumpPercentile(pb.heightCm, pb.modality)}</em>
                </div>
              </Link>
            ))}
            {personalBests.length === 0 && <p className="small muted">Todavía sin registros.</p>}
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">Volumen</p>
              <h2>Últimos meses</h2>
            </div>
            <CalendarRange size={19} className="panel-icon" />
          </div>
          <div className="month-list">
            {monthly.map(([key, value]) => {
              const max = Math.max(...monthly.map(([, entry]) => entry.count));
              return (
                <div key={key} className="month-row">
                  <span>
                    {new Intl.DateTimeFormat("es-ES", { month: "short", year: "2-digit" })
                      .format(new Date(`${key}-02`))
                      .replace(".", "")}
                  </span>
                  <div className="month-bar">
                    <span style={{ width: `${(value.count / max) * 100}%` }} />
                  </div>
                  <span className="numeric">
                    {value.count} · {number(value.sum / value.count, 1)} cm
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="panel-kicker">Comparativa</p>
            <h2>Las dos modalidades</h2>
          </div>
        </div>
        <div className="modality-compare">
          {[
            { label: "Salto parado", items: standing, best: bestStanding, gain: gainStanding },
            { label: "Con carrerilla", items: approach, best: bestApproach, gain: gainApproach },
          ].map((row) => (
            <div key={row.label} className="modality-row">
              <div>
                <strong>{row.label}</strong>
                <span>{row.items.length} registros</span>
              </div>
              <div className="modality-bar">
                <span
                  style={{
                    width: `${Math.min(100, ((row.best ?? 0) / Math.max(bestStanding ?? 1, bestApproach ?? 1, 1)) * 100)}%`,
                  }}
                />
              </div>
              <div className="modality-numbers">
                <strong>{row.best ? number(row.best, 1) : "—"} cm</strong>
                <span>
                  {row.gain !== null ? `${row.gain >= 0 ? "+" : ""}${number(row.gain, 1)} cm` : "sin tendencia"}
                </span>
              </div>
            </div>
          ))}
        </div>
        <p className="profile-fineprint">
          La comparación usa tu propio historial. Los percentiles son orientativos y no sustituyen
          una valoración física ni médica.
        </p>
      </section>
    </div>
  );
}
