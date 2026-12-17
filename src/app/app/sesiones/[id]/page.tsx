import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Camera,
  ChevronRight,
  CircleAlert,
  Gauge,
  Ruler,
  Sparkles,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { analyzeJumpAction } from "@/app/actions/jumps";
import { getAIQuota, getAnalysis, getJump, getJumpVideoUrl, listUserJumps } from "@/lib/data";
import { dateLong, modalityLabel, number } from "@/lib/format";
import { intlLocale } from "@/lib/i18n-shared";
import { getT } from "@/lib/i18n";
import { jumpPercentile } from "@/lib/measurement";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("Sesión de salto") };
}

export default async function SessionPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ nueva?: string; analizado?: string; error?: string }>;
}) {
  const { locale, t } = await getT();
  const { id } = await params;
  const query = await searchParams;
  const user = await requireUser(`/app/sesiones/${id}`);
  const jump = await getJump(id, user);
  if (!jump) notFound();

  const [analysis, videoUrl, quota, history] = await Promise.all([
    getAnalysis(jump.id),
    getJumpVideoUrl(jump.videoPath),
    getAIQuota(user),
    listUserJumps(user.id),
  ]);

  const previous = history.filter((item) => item.modality === jump.modality && item.id !== jump.id);
  const previousBest = previous.reduce((max, item) => Math.max(max, item.heightCm), 0);
  const isPB = jump.heightCm > previousBest;
  const percentile = jumpPercentile(jump.heightCm, jump.modality);

  const fallbackReferences = [
    {
      title: t("Ejemplo de despegue desde el frente"),
      note: t(
        "Cámara a la altura de la cadera, 60 fps. Mira el tobillo en el último contacto antes de despegar.",
      ),
      lessonSlug: jump.modality === "approach" ? "carrerilla-tres-pasos" : "squat-jump-talon-techo",
    },
    {
      title: t("Serie de aterrizajes controlados"),
      note: t("Diez recepciones desde poca altura. El objetivo es el silencio, no la altura."),
      lessonSlug: "aterrizaje-sin-ruido",
    },
  ];

  const references = (analysis?.references ?? fallbackReferences).map((reference) => ({
    ...reference,
    title: t(reference.title),
    note: t(reference.note),
  }));

  return (
    <div className="page">
      <div className="session-top">
        <Link href="/app/historial" className="back-link">
          <ArrowLeft size={15} /> {t("Volver al historial")}
        </Link>
        <span className={`badge ${jump.modality === "approach" ? "badge-accent" : "badge-soft"}`}>
          {modalityLabel(jump.modality, locale)}
        </span>
      </div>

      {query.nueva && (
        <div className="form-ok">
          {t("Salto guardado.")} {analysis ? "" : t("Ya puedes pedir el análisis técnico.")}
        </div>
      )}
      {query.analizado && <div className="form-ok">{t("Análisis listo. Lee los hallazgos y las tareas.")}</div>}
      {query.error && <div className="form-error">{query.error}</div>}

      <header className="session-head">
        <div className="session-head-main">
          <p className="eyebrow">{dateLong(jump.measuredAt, locale)}</p>
          <h1 className="session-height">
            <span>{number(jump.heightCm, 1, locale)}</span>
            <small>cm</small>
          </h1>
          <div className="session-meta">
            <span>
              <Ruler size={14} /> {modalityLabel(jump.modality, locale)}
            </span>
            <span>
              <Camera size={14} /> {jump.source === "video" ? t("Medición por vídeo") : t("Entrada manual")}
            </span>
            {jump.flightTimeMs && (
              <span>
                <Gauge size={14} /> {t("{ms} ms de vuelo", { ms: jump.flightTimeMs })}
              </span>
            )}
            <span>
              <BadgeCheck size={14} /> {t("Percentil {n}", { n: percentile })}
            </span>
          </div>
        </div>
        <div className="session-badges">
          {isPB && <span className="badge badge-accent">{t("Mejor marca")}</span>}
          <span className="badge badge-soft">
            {t("Registro #{n}", { n: history.filter((item) => item.id !== jump.id).length + 1 })}
          </span>
        </div>
      </header>

      <div className="session-grid">
        <div className="session-main">
          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="panel-kicker">{t("Captura")}</p>
                <h2>{t("El intento grabado")}</h2>
              </div>
              {videoUrl && (
                <a href={videoUrl} target="_blank" rel="noreferrer" className="panel-link">
                  {t("Abrir vídeo")} <ArrowUpRight size={14} />
                </a>
              )}
            </div>
            {videoUrl ? (
              <div className="session-video">
                <video src={videoUrl} controls playsInline preload="metadata" />
              </div>
            ) : (
              <div className="session-video-empty">
                <Camera size={30} strokeWidth={1.3} />
                <h3>{jump.videoPath ? t("Vídeo no disponible") : t("Este intento no tiene vídeo")}</h3>
                <p>
                  {jump.videoPath
                    ? t(
                        "El archivo existe en el almacenamiento pero no se pudo firmar la URL. Vuelve a intentarlo desde el historial.",
                      )
                    : t(
                        "La altura se guardó manualmente. Para el análisis técnico completo, graba el salto en el próximo intento.",
                      )}
                </p>
                <Link href="/app/medir" className="btn btn-outline btn-sm">
                  {t("Medir con vídeo")}
                </Link>
              </div>
            )}

            <div className="ruler-readout-block">
              <div className="ruler-readout-head">
                <span>{t("Regla digital · 0–80 cm")}</span>
                <span className="numeric">{number(jump.heightCm, 1, locale)} cm</span>
              </div>
              <div className="ruler-bar">
                <span style={{ width: `${Math.min(100, (jump.heightCm / 80) * 100)}%` }} />
                <i style={{ left: `${Math.min(100, (jump.heightCm / 80) * 100)}%` }} />
              </div>
              <div className="ruler-bar-labels">
                <span>0</span>
                <span>20</span>
                <span>40</span>
                <span>60</span>
                <span>80</span>
              </div>
            </div>

            {jump.notes && (
              <div className="session-notes">
                <span className="studio-label">{t("Notas del intento")}</span>
                <p>{t(jump.notes)}</p>
              </div>
            )}
          </section>

          {analysis ? (
            <section className="panel analysis-panel">
              <div className="panel-head">
                <div>
                  <p className="panel-kicker">{t("Diagnóstico técnico")}</p>
                  <h2>{t("Qué te está costando centímetros")}</h2>
                </div>
                <div className="score-ring" style={{ "--score": analysis.score } as React.CSSProperties}>
                  <span>{analysis.score}</span>
                  <small>/100</small>
                </div>
              </div>

              <p className="session-analysis-summary">{t(analysis.summary)}</p>

              <div className="finding-list">
                {analysis.findings.map((finding, index) => (
                  <article key={index} className="finding-block">
                    <div className="finding-block-head">
                      <span className={`finding-sev sev-${finding.severity}`}>{t(finding.severity)}</span>
                      <span className="finding-area">{t(finding.area)}</span>
                    </div>
                    <h3>{t(finding.title)}</h3>
                    <p>{t(finding.detail)}</p>
                  </article>
                ))}
              </div>

              <div className="rec-list">
                <h3 className="rec-title">{t("Tareas para la próxima semana")}</h3>
                {analysis.recommendations.map((rec) => (
                  <article key={rec.priority} className="rec-item">
                    <span className="rec-number">{String(rec.priority).padStart(2, "0")}</span>
                    <div>
                      <h4>{t(rec.title)}</h4>
                      <p>{t(rec.detail)}</p>
                      <span className="rec-drill">{t(rec.drill)}</span>
                      {rec.lessonSlug && (
                        <Link href={`/app/aprendizaje/${rec.lessonSlug}`} className="rec-link">
                          {t("Leer la lección")} <ChevronRight size={13} />
                        </Link>
                      )}
                    </div>
                  </article>
                ))}
              </div>

              <div className="panel-foot">
                <span>{t(analysis.engine)}</span>
                <span>
                  {new Intl.DateTimeFormat(intlLocale(locale), {
                    day: "numeric",
                    month: "long",
                    hour: "2-digit",
                    minute: "2-digit",
                  }).format(new Date(analysis.createdAt))}
                </span>
              </div>
            </section>
          ) : (
            <section className="panel">
              <div className="analysis-request">
                <span className="analysis-request-icon">
                  <Sparkles size={26} strokeWidth={1.4} />
                </span>
                <div>
                  <h2>{t("Este salto todavía no tiene análisis.")}</h2>
                  <p>
                    {t(
                      "El análisis cruza la altura, el tiempo de vuelo y tu historial para priorizar las tres correcciones que más centímetros te están costando. Cada tarea viene con una lección de referencia.",
                    )}
                  </p>
                  <form action={analyzeJumpAction} className="analysis-request-actions">
                    <input type="hidden" name="jumpId" value={jump.id} />
                    <button type="submit" className="btn btn-primary">
                      <Sparkles size={16} /> {t("Analizar salto")}
                    </button>
                    <span className="tiny muted">
                      {quota.pro
                        ? t("Plan Pro · análisis ilimitados")
                        : t("Quedan {remaining} de {limit} análisis este mes", {
                            remaining: quota.remaining,
                            limit: quota.limit,
                          })}
                    </span>
                  </form>
                </div>
              </div>
            </section>
          )}
        </div>

        <aside className="session-aside">
          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="panel-kicker">{t("Referencia visual")}</p>
                <h2>{t("Ejemplos")}</h2>
              </div>
            </div>
            <div className="reference-list">
              {references.map((reference) => (
                <article key={reference.title} className="reference-item">
                  <span className="reference-thumb" aria-hidden="true">
                    <Ruler size={18} />
                  </span>
                  <div>
                    <strong>{reference.title}</strong>
                    <p>{reference.note}</p>
                    {reference.lessonSlug && (
                      <Link href={`/app/aprendizaje/${reference.lessonSlug}`} className="tiny link-plain">
                        {t("Ver lección")}
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="panel session-compare">
            <div className="panel-head">
              <div>
                <p className="panel-kicker">{t("Comparativa")}</p>
                <h2>{t("Contra tu historial")}</h2>
              </div>
            </div>
            <dl className="compare-list">
              <div>
                <dt>{t("Mejor marca previa")}</dt>
                <dd>{previousBest ? `${number(previousBest, 1, locale)} cm` : "—"}</dd>
              </div>
              <div>
                <dt>{t("Diferencia")}</dt>
                <dd className={previousBest && jump.heightCm >= previousBest ? "up" : ""}>
                  {previousBest
                    ? `${jump.heightCm >= previousBest ? "+" : ""}${number(jump.heightCm - previousBest, 1, locale)} cm`
                    : t("Primer registro")}
                </dd>
              </div>
              <div>
                <dt>{t("Media de la modalidad")}</dt>
                <dd>
                  {previous.length
                    ? `${number(previous.reduce((sum, item) => sum + item.heightCm, 0) / previous.length, 1, locale)} cm`
                    : "—"}
                </dd>
              </div>
              <div>
                <dt>{t("Saltos de esta modalidad")}</dt>
                <dd>{previous.length + 1}</dd>
              </div>
            </dl>
            {previousBest && jump.heightCm > previousBest && (
              <div className="pb-note">
                <BadgeCheck size={15} />{" "}
                {t("Nuevo mejor registro de {modality}.", {
                  modality: modalityLabel(jump.modality, locale).toLowerCase(),
                })}
              </div>
            )}
          </section>

          {jump.source === "manual" && (
            <div className="notice-box">
              <CircleAlert size={15} />{" "}
              {t(
                "La entrada manual no permite análisis de vídeo. La altura cuenta para tu historial, pero no para la técnica.",
              )}
            </div>
          )}

          <Link href="/app/medir" className="btn btn-primary btn-block">
            {t("Medir otro salto")}
          </Link>
        </aside>
      </div>
    </div>
  );
}
