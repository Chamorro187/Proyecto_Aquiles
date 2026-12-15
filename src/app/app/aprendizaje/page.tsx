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

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Biblioteca",
};

export default async function LearningPage({
  searchParams,
}: {
  searchParams: Promise<{ nivel?: string; categoria?: string }>;
}) {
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
          <p className="eyebrow">Aprendizaje</p>
          <h1>La técnica, por escrito.</h1>
          <p className="page-sub">
            Ocho lecciones cortas por nivel. Cada una termina con una tarea que se puede medir. Marca
            la lección como leída cuando la hayas probado en pista.
          </p>
        </div>
        <div className="page-actions">
          <Link href="/app/planes" className="btn btn-outline">
            <Target size={15} /> Ver planes
          </Link>
          {nextLesson && (
            <Link href={`/app/aprendizaje/${nextLesson.slug}`} className="btn btn-primary">
              Continuar <ArrowRight size={15} />
            </Link>
          )}
        </div>
      </header>

      <section className="learning-progress">
        <div>
          <span>Progreso de la biblioteca</span>
          <strong>
            {completed.length} de {lessons.length} lecciones
          </strong>
        </div>
        <div className="progress-track">
          <span style={{ width: `${progress}%` }} />
        </div>
        <span className="learning-progress-number">{progress}%</span>
      </section>

      <div className="filter-pills learning-filters">
        <Link href="/app/aprendizaje" className={!params.nivel && !params.categoria ? "active" : ""}>
          Todo
        </Link>
        {levels.map((level) => (
          <Link
            key={level}
            href={`/app/aprendizaje?nivel=${encodeURIComponent(level)}`}
            className={params.nivel === level ? "active" : ""}
          >
            {level}
          </Link>
        ))}
        {categories.map((category) => (
          <Link
            key={category}
            href={`/app/aprendizaje?categoria=${encodeURIComponent(category)}`}
            className={params.categoria === category ? "active" : ""}
          >
            {category}
          </Link>
        ))}
      </div>

      <div className="library-grid">
        {visible.map((lesson, index) => {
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
                  <span className="badge badge-soft">{lesson.level}</span>
                  <span className="badge badge-soft">{lesson.category}</span>
                </div>
                {done && (
                  <span className="library-check" title="Completada">
                    <Check size={14} />
                  </span>
                )}
              </div>
              <h3>{lesson.title}</h3>
              <p>{lesson.summary}</p>
              <div className="library-foot">
                <span>
                  <BookOpen size={13} /> {lesson.minutes} min
                </span>
                <span className="library-open">
                  {done ? "Repasar" : "Abrir"} <ChevronRight size={14} />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {visible.length === 0 && (
        <div className="empty-state">
          <GraduationCap size={28} strokeWidth={1.4} />
          <h3>Nada con esos filtros.</h3>
          <p>Prueba a quitar el nivel o la categoría.</p>
          <Link href="/app/aprendizaje" className="btn btn-outline">
            Ver todo
          </Link>
        </div>
      )}

      <div className="library-note">
        <GraduationCap size={22} />
        <div>
          <strong>Leer no es entrenar.</strong>
          <p>
            Cada lección es una dosis corta: un concepto y una tarea. Si la tarea no cabe en tu
            sesión de hoy, no la metas. Programa el trabajo antes de sumar volumen.
          </p>
        </div>
      </div>
    </div>
  );
}
