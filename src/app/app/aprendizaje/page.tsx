import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  GraduationCap,
  Target,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { listLessonProgress, listLessons } from "@/lib/data";
import { getT } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("Biblioteca") };
}

export default async function LearningPage({
  searchParams,
}: {
  searchParams: Promise<{ nivel?: string; categoria?: string }>;
}) {
  const { t } = await getT();
  const user = await requireUser("/app/aprendizaje");
  const params = await searchParams;
  const [lessons, completed] = await Promise.all([listLessons(), listLessonProgress(user.id)]);

  const levels = [...new Set(lessons.map((lesson) => lesson.level))];
  const categories = [...new Set(lessons.map((lesson) => lesson.category))];
  const visible = lessons.filter((lesson) => {
    if (params.nivel && lesson.level !== params.nivel) return false;
    if (params.categoria && lesson.category !== params.categoria) return false;
    return true;
  });

  const progress = lessons.length ? Math.round((completed.length / lessons.length) * 100) : 0;
  const nextLesson = lessons.find((lesson) => !completed.includes(lesson.slug));

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">{t("Aprendizaje")}</p>
          <h1>{t("La técnica, por escrito.")}</h1>
          <p className="page-sub">
            {t(
              "Ocho lecciones cortas por nivel. Cada una termina con una tarea que se puede medir. Marca la lección como leída cuando la hayas probado en pista.",
            )}
          </p>
        </div>
        <div className="page-actions">
          <Link href="/app/planes" className="btn btn-outline">
            <Target size={15} /> {t("Ver planes")}
          </Link>
          {nextLesson && (
            <Link href={`/app/aprendizaje/${nextLesson.slug}`} className="btn btn-primary">
              {t("Continuar")} <ArrowRight size={15} />
            </Link>
          )}
        </div>
      </header>

      <section className="learning-progress">
        <div>
          <span>{t("Progreso de la biblioteca")}</span>
          <strong>
            {t("{done} de {total} lecciones", { done: completed.length, total: lessons.length })}
          </strong>
        </div>
        <div className="progress-track">
          <span style={{ width: `${progress}%` }} />
        </div>
        <span className="learning-progress-number">{progress}%</span>
      </section>

      <div className="filter-pills learning-filters">
        <Link href="/app/aprendizaje" className={!params.nivel && !params.categoria ? "active" : ""}>
          {t("Todo")}
        </Link>
        {levels.map((level) => (
          <Link
            key={level}
            href={`/app/aprendizaje?nivel=${encodeURIComponent(level)}`}
            className={params.nivel === level ? "active" : ""}
          >
            {t(level)}
          </Link>
        ))}
        {categories.map((category) => (
          <Link
            key={category}
            href={`/app/aprendizaje?categoria=${encodeURIComponent(category)}`}
            className={params.categoria === category ? "active" : ""}
          >
            {t(category)}
          </Link>
        ))}
      </div>

      <div className="library-grid">
        {visible.map((lesson) => {
          const done = completed.includes(lesson.slug);
          return (
            <Link
              key={lesson.slug}
              href={`/app/aprendizaje/${lesson.slug}`}
              className={`library-card${done ? " done" : ""}`}
            >
              <div className="library-card-top">
                <span className="library-number">{String(lesson.position).padStart(2, "0")}</span>
                <div className="library-badges">
                  <span className="badge badge-soft">{t(lesson.level)}</span>
                  <span className="badge badge-soft">{t(lesson.category)}</span>
                </div>
                {done && (
                  <span className="library-check" title={t("Completada")}>
                    <Check size={14} />
                  </span>
                )}
              </div>
              <h3>{t(lesson.title)}</h3>
              <p>{t(lesson.summary)}</p>
              <div className="library-foot">
                <span>
                  <BookOpen size={13} /> {lesson.minutes} min
                </span>
                <span className="library-open">
                  {done ? t("Repasar") : t("Abrir")} <ChevronRight size={14} />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {visible.length === 0 && (
        <div className="empty-state">
          <GraduationCap size={28} strokeWidth={1.4} />
          <h3>{t("Nada con esos filtros.")}</h3>
          <p>{t("Prueba a quitar el nivel o la categoría.")}</p>
          <Link href="/app/aprendizaje" className="btn btn-outline">
            {t("Ver todo")}
          </Link>
        </div>
      )}

      <div className="library-note">
        <GraduationCap size={22} />
        <div>
          <strong>{t("Leer no es entrenar.")}</strong>
          <p>
            {t(
              "Cada lección es una dosis corta: un concepto y una tarea. Si la tarea no cabe en tu sesión de hoy, no la metas. Programa el trabajo antes de sumar volumen.",
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
