import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Gauge,
  Plus,
  Ruler,
  Sparkles,
  Trash2,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { deleteJumpAction } from "@/app/actions/jumps";
import { getAnalysis, listUserJumps } from "@/lib/data";
import { JumpChart } from "@/components/jump-chart";
import { dateLong, modalityLabel, number } from "@/lib/format";
import { getT } from "@/lib/i18n";
import { jumpPercentile } from "@/lib/measurement";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("Historial de saltos") };
}

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ modalidad?: string; ok?: string; error?: string }>;
}) {
  const { locale, t } = await getT();
  const user = await requireUser("/app/historial");
  const params = await searchParams;
  const sessions = await listUserJumps(user.id);
  const filter = params.modalidad === "standing" || params.modalidad === "approach" ? params.modalidad : null;
  const visible = filter ? sessions.filter((session) => session.modality === filter) : sessions;

  const analyses = new Map<string, boolean>();
  await Promise.all(
    visible.slice(0, 40).map(async (session) => {
      const analysis = await getAnalysis(session.id);
      analyses.set(session.id, Boolean(analysis));
    }),
  );

  const best = visible.reduce(
    (acc, session) => ({
      standing: session.modality === "standing" ? Math.max(acc.standing, session.heightCm) : acc.standing,
      approach: session.modality === "approach" ? Math.max(acc.approach, session.heightCm) : acc.approach,
    }),
    { standing: 0, approach: 0 },
  );

  const videos = visible.filter((session) => session.videoPath).length;

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">{t("Registro")}</p>
          <h1>{t("Tu historial.")}</h1>
          <p className="page-sub">
            {t(
              "Cada intento guardado con su altura, su tiempo de vuelo y su análisis. Sin registro no hay progreso que discutir.",
            )}
          </p>
        </div>
        <div className="page-actions">
          <Link href="/app/progreso" className="btn btn-outline">
            <Gauge size={15} /> {t("Progreso")}
          </Link>
          <Link href="/app/medir" className="btn btn-primary">
            <Plus size={16} /> {t("Medir salto")}
          </Link>
        </div>
      </header>

      {params.ok === "eliminado" && <div className="form-ok">{t("Salto eliminado del historial.")}</div>}
      {params.error && <div className="form-error">{params.error}</div>}

      <section className="history-summary">
        <div>
          <span>{t("Registros")}</span>
          <strong>{visible.length}</strong>
        </div>
        <div>
          <span>{t("Mejor parado")}</span>
          <strong>{best.standing ? `${number(best.standing, 1, locale)} cm` : "—"}</strong>
        </div>
        <div>
          <span>{t("Mejor con carrerilla")}</span>
          <strong>{best.approach ? `${number(best.approach, 1, locale)} cm` : "—"}</strong>
        </div>
        <div>
          <span>{t("Con vídeo")}</span>
          <strong>{videos}</strong>
        </div>
        <div>
          <span>{t("Analizados")}</span>
          <strong>{[...analyses.values()].filter(Boolean).length}</strong>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="panel-kicker">{t("Tendencia")}</p>
            <h2>{t("Altura por sesión")}</h2>
          </div>
          <div className="filter-pills">
            <Link href="/app/historial" className={!filter ? "active" : ""}>
              {t("Todo")}
            </Link>
            <Link href="/app/historial?modalidad=standing" className={filter === "standing" ? "active" : ""}>
              {t("Parado")}
            </Link>
            <Link href="/app/historial?modalidad=approach" className={filter === "approach" ? "active" : ""}>
              {t("Carrerilla")}
            </Link>
          </div>
        </div>
        {visible.length ? (
          <JumpChart sessions={visible} height={220} />
        ) : (
          <div className="chart-empty">
            <span>{t("Sin registros en esta modalidad.")}</span>
          </div>
        )}
      </section>

      <section className="panel history-panel">
        <div className="panel-head">
          <div>
            <p className="panel-kicker">{t("Intentos")}</p>
            <h2>{t("Todos los registros")}</h2>
          </div>
          <span className="tiny muted">{t("{n} en total", { n: visible.length })}</span>
        </div>

        {visible.length === 0 ? (
          <div className="empty-inline">
            <Ruler size={28} strokeWidth={1.4} />
            <h3>{t("Ningún salto guardado")}</h3>
            <p>{t("Mide el primero y este historial empieza a tener sentido.")}</p>
            <Link href="/app/medir" className="btn btn-primary btn-sm">
              {t("Medir salto")}
            </Link>
          </div>
        ) : (
          <div className="history-table-wrap">
            <table className="data-table history-table">
              <thead>
                <tr>
                  <th>{t("Fecha")}</th>
                  <th>{t("Modalidad")}</th>
                  <th>{t("Altura")}</th>
                  <th>{t("Vuelo")}</th>
                  <th>{t("Percentil")}</th>
                  <th>{t("Fuente")}</th>
                  <th>{t("Análisis")}</th>
                  <th aria-label={t("Acciones")} />
                </tr>
              </thead>
              <tbody>
                {visible.map((session) => (
                  <tr key={session.id}>
                    <td>
                      <Link href={`/app/sesiones/${session.id}`} className="table-link">
                        {dateLong(session.measuredAt, locale)}
                      </Link>
                    </td>
                    <td>
                      <span className={`badge ${session.modality === "approach" ? "badge-accent" : "badge-soft"}`}>
                        {modalityLabel(session.modality, locale)}
                      </span>
                    </td>
                    <td className="numeric">
                      <strong>{number(session.heightCm, 1, locale)}</strong> cm
                    </td>
                    <td className="numeric">{session.flightTimeMs ? `${session.flightTimeMs} ms` : "—"}</td>
                    <td className="numeric">{jumpPercentile(session.heightCm, session.modality)}</td>
                    <td>
                      <span className="table-source">
                        {session.source === "video" ? <Camera size={13} /> : <Ruler size={13} />}
                        {session.source === "video" ? t("Vídeo") : t("Manual")}
                      </span>
                    </td>
                    <td>
                      {analyses.get(session.id) ? (
                        <span className="badge badge-verified">
                          <Sparkles size={11} /> {t("Listo")}
                        </span>
                      ) : (
                        <span className="badge badge-soft">{t("Sin analizar")}</span>
                      )}
                    </td>
                    <td>
                      <div className="row-actions">
                        <Link href={`/app/sesiones/${session.id}`} className="icon-action" title={t("Abrir sesión")}>
                          <ArrowRight size={15} />
                        </Link>
                        <form action={deleteJumpAction}>
                          <input type="hidden" name="jumpId" value={session.id} />
                          <button type="submit" className="icon-action danger" title={t("Eliminar registro")}>
                            <Trash2 size={14} />
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
