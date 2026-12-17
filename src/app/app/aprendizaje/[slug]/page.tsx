import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  CircleCheck,
  ClipboardCheck,
  Clock,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getLesson, listLessonProgress, listLessons } from "@/lib/data";
import { toggleLessonAction } from "@/app/actions/learning";
import { getT } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { t } = await getT();
  const { slug } = await params;
  const lesson = await getLesson(slug);
  return {
    title: lesson ? t(lesson.title) : t("Lección"),
    description: lesson ? t(lesson.summary) : undefined,
  };
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { t } = await getT();
  const { slug } = await params;
  const user = await requireUser(`/app/aprendizaje/${slug}`);
  const [lesson, completed] = await Promise.all([getLesson(slug), listLessonProgress(user.id)]);
  if (!lesson) notFound();

  const lessons = await listLessons();
  const index = lessons.findIndex((item) => item.slug === lesson.slug);
  const next = lessons[index + 1] ?? null;
  const previous = lessons[index - 1] ?? null;
  const isDone = completed.includes(lesson.slug);
  const redirectTo = `/app/aprendizaje/${lesson.slug}`;

  return (
    <div className="page lesson-page">
      <div className="session-top">
        <Link href="/app/aprendizaje" className="back-link">
          <ArrowLeft size={15} /> {t("Biblioteca")}
        </Link>
        <div className="lesson-page-badges">
          <span className="badge badge-soft">{t(lesson.level)}</span>
          <span className="badge badge-soft">{t(lesson.category)}</span>
          <span className="badge badge-soft">
            <Clock size={11} /> {lesson.minutes} min
          </span>
        </div>
      </div>

      <div className="lesson-layout">
        <article className="lesson-article">
          <header>
            <p className="eyebrow">
              {t("Lección {n}", { n: String(lesson.position).padStart(2, "0") })}
            </p>
            <h1>{t(lesson.title)}</h1>
            <p className="lesson-summary">{t(lesson.summary)}</p>
            {isDone && (
              <span className="lesson-done-badge">
                <CircleCheck size={15} /> {t("Lección completada")}
              </span>
            )}
          </header>

          <div className="lesson-content">
            {lesson.content.map((section) => (
              <section key={section.heading}>
                <h2>{t(section.heading)}</h2>
                <p>{t(section.body)}</p>
              </section>
            ))}
          </div>

          <div className="drill-box">
            <div className="drill-box-head">
              <ClipboardCheck size={18} />
              <h2>{t("La tarea")}</h2>
            </div>
            <ul>
              {lesson.drills.map((drill) => (
                <li key={drill}>
                  <Check size={14} /> {t(drill)}
                </li>
              ))}
            </ul>
            <p className="drill-box-note">
              {t(
                "Hazlo después de calentar y antes de la parte fuerte de la sesión. Si el salto baja 2 cm dentro de la serie, la dosis era demasiado.",
              )}
            </p>
          </div>

          <form action={toggleLessonAction} className="lesson-complete">
            <input type="hidden" name="slug" value={lesson.slug} />
            <input type="hidden" name="redirectTo" value={redirectTo} />
            <button type="submit" className={`btn ${isDone ? "btn-outline" : "btn-primary"}`}>
              {isDone ? (
                <>
                  <Check size={16} /> {t("Marcada como leída")}
                </>
              ) : (
                <>
                  <BookOpen size={16} /> {t("Marcar como leída")}
                </>
              )}
            </button>
            <span className="tiny muted">
              {t("Marca solo cuando hayas probado la tarea. Si no, la barra avanza sin criterio.")}
            </span>
          </form>
        </article>

        <aside className="lesson-aside">
          <div className="panel">
            <div className="panel-head">
              <div>
                <p className="panel-kicker">{t("En esta lección")}</p>
                <h2>{t("Bloques")}</h2>
              </div>
            </div>
            <ol className="lesson-toc">
              {lesson.content.map((section, sectionIndex) => (
                <li key={section.heading}>
                  <span>{String(sectionIndex + 1).padStart(2, "0")}</span>
                  <div>
                    <strong>{t(section.heading)}</strong>
                    <p>{t(section.body).slice(0, 90)}…</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="lesson-nav">
            {previous ? (
              <Link href={`/app/aprendizaje/${previous.slug}`} className="lesson-nav-link">
                <ArrowLeft size={14} />
                <span>
                  <small>{t("Anterior")}</small>
                  {t(previous.title)}
                </span>
              </Link>
            ) : (
              <span className="lesson-nav-link disabled" />
            )}
            {next ? (
              <Link href={`/app/aprendizaje/${next.slug}`} className="lesson-nav-link next">
                <span>
                  <small>{t("Siguiente")}</small>
                  {t(next.title)}
                </span>
                <ArrowRight size={14} />
              </Link>
            ) : (
              <Link href="/app/planes" className="lesson-nav-link next">
                <span>
                  <small>{t("Siguiente paso")}</small>
                  {t("Ver planes")}
                </span>
                <ChevronRight size={14} />
              </Link>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
