import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Camera,
  Check,
  ChevronRight,
  Gauge,
  GraduationCap,
  LineChart,
  Ruler,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Target,
  UserRound,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { HeroRuler } from "@/components/hero-ruler";
import { TrainerCard } from "@/components/trainer-card";
import { getPublicStats, listLessons, listTrainers } from "@/lib/data";
import { number } from "@/lib/format";
import { getT } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { locale, t } = await getT();
  const [stats, trainers, lessons] = await Promise.all([
    getPublicStats(),
    listTrainers(),
    listLessons(),
  ]);
  const featured = trainers.slice(0, 3);

  const loop = [
    {
      number: "01",
      title: t("Mide"),
      text: t(
        "Graba el salto con el móvil. Marca despegue y aterrizaje. La altura sale en centímetros, con regla digital y tiempo de vuelo.",
      ),
      icon: Ruler,
    },
    {
      number: "02",
      title: t("Analiza"),
      text: t(
        "El análisis cruza altura, vídeo y tu historial para señalar el fallo que más centímetros te está costando. Sin recetas genéricas.",
      ),
      icon: ScanLine,
    },
    {
      number: "03",
      title: t("Corrige"),
      text: t(
        "Sales con una tarea concreta, un vídeo de referencia y un entrenador certificado si necesitas ojos expertos.",
      ),
      icon: Target,
    },
  ];

  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="hero-inner">
            <div className="hero-copy">
              <p className="hero-kicker">
                <span className="live-dot" /> {t("Medición, técnica y entrenadores en un solo sitio")}
              </p>
              <h1>
                {t("No hay techo.")}
                <br />
                <span className="hero-title-accent">{t("Solo récords.")}</span>
              </h1>
              <p className="hero-lede">
                {t(
                  "Mide tu salto en centímetros, entiende qué falla en el vídeo y trabaja con un entrenador con certificación federativa. Sin cábalas y sin planes de fotocopia.",
                )}
              </p>
              <div className="hero-cta">
                <Link href="/registro?rol=jugador" className="btn btn-primary btn-lg">
                  {t("Medir mi primer salto")} <ArrowUpRight size={18} />
                </Link>
                <Link href="/entrenadores" className="btn btn-outline btn-lg">
                  {t("Buscar entrenador")}
                </Link>
              </div>
              <dl className="hero-facts">
                <div>
                  <dt>{number(stats.jumps, 0, locale)}+</dt>
                  <dd>{t("saltos medidos en la plataforma")}</dd>
                </div>
                <div>
                  <dt>{stats.trainers}</dt>
                  <dd>{t("entrenadores con certificación verificada")}</dd>
                </div>
                <div>
                  <dt>{stats.rating.toFixed(1)}/5</dt>
                  <dd>{t("valoración media tras las sesiones")}</dd>
                </div>
              </dl>
            </div>
            <HeroRuler />
          </div>
        </section>

        <section className="role-start" id="empezar">
          <div className="shell">
            <div className="section-head split-head">
              <div>
                <p className="eyebrow">{t("Empieza ahora")}</p>
                <h2>{t("Elige cómo quieres entrar.")}</h2>
              </div>
              <div className="head-aside">
                <p>
                  {t(
                    "Puedes empezar como jugador para medir y entrenar tu salto, o como entrenador para subir tu título y recibir reservas.",
                  )}
                </p>
              </div>
            </div>

            <div className="role-start-grid">
              <article className="role-card">
                <div className="role-card-top">
                  <span className="role-card-icon" aria-hidden="true">
                    <UserRound size={24} />
                  </span>
                  <span className="badge badge-soft">{t("Jugador")}</span>
                </div>
                <h3>{t("Mide, entiende y entrena tu salto.")}</h3>
                <p>
                  {t(
                    "Crea tu cuenta gratis, mide tu primer salto y reserva sesiones con entrenadores certificados cuando lo necesites.",
                  )}
                </p>
                <ul className="check-list">
                  <li>
                    <Check size={16} /> {t("Medición de salto y análisis técnico desde el móvil.")}
                  </li>
                  <li>
                    <Check size={16} /> {t("Historial, progreso y planes de entrenamiento.")}
                  </li>
                  <li>
                    <Check size={16} /> {t("Reserva y paga sesiones con entrenadores verificados.")}
                  </li>
                </ul>
                <div className="role-card-actions">
                  <Link href="/registro?rol=jugador" className="btn btn-primary">
                    {t("Empezar como jugador")} <ArrowRight size={16} />
                  </Link>
                  <Link href="/acceder?rol=jugador" className="btn btn-ghost">
                    {t("Entrar como jugador")}
                  </Link>
                </div>
              </article>

              <article className="role-card role-card-trainer">
                <div className="role-card-top">
                  <span className="role-card-icon" aria-hidden="true">
                    <GraduationCap size={24} />
                  </span>
                  <span className="badge badge-accent">{t("Entrenador")}</span>
                </div>
                <h3>{t("Entrena, cobra tus sesiones y gestiona tu agenda.")}</h3>
                <p>
                  {t(
                    "Da de alta tu perfil profesional subiendo tu título de entrenador. Un administrador revisa la certificación antes de publicar tu perfil.",
                  )}
                </p>
                <ul className="check-list">
                  <li>
                    <Check size={16} /> {t("Título obligatorio desde el primer paso del registro.")}
                  </li>
                  <li>
                    <Check size={16} /> {t("Panel con agenda, ingresos y valoraciones.")}
                  </li>
                  <li>
                    <Check size={16} /> {t("Cobros con tarjeta, imagin, Bizum, PayPal o carteras.")}
                  </li>
                </ul>
                <div className="role-card-actions">
                  <Link href="/registro?rol=entrenador" className="btn btn-primary">
                    {t("Empezar como entrenador")} <ArrowRight size={16} />
                  </Link>
                  <Link href="/acceder?rol=entrenador" className="btn btn-ghost">
                    {t("Entrar como entrenador")}
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </section>

        <div className="stat-strip">
          <div>
            <span>{t("Dos modalidades")}</span>
            <strong>{t("Parado y con carrerilla")}</strong>
          </div>
          <div>
            <span>{t("Medida real")}</span>
            <strong>{t("Centímetros, no sensaciones")}</strong>
          </div>
          <div>
            <span>{t("Análisis")}</span>
            <strong>{t("Vídeo + historial + IA")}</strong>
          </div>
          <div>
            <span>{t("Confianza")}</span>
            <strong>{t("Certificación federativa")}</strong>
          </div>
        </div>

        <section className="section section-rule" id="medicion">
          <div className="shell">
            <div className="section-head split-head">
              <div>
                <p className="eyebrow">{t("Medición de salto")}</p>
                <h2>
                  {t("La altura no lo cuenta")}
                  <br />
                  {t("todo. Pero es un buen sitio")}
                  <br />
                  {t("para empezar.")}
                </h2>
              </div>
              <div className="head-aside">
                <p>
                  {t(
                    "Aquiles mide salto parado y salto con carrerilla sobre el vídeo. Tú marcas los fotogramas; la herramienta calcula la altura y guarda el intento.",
                  )}
                </p>
                <Link href="/registro" className="link-arrow">
                  {t("Probar la medición")} <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            <div className="loop-grid">
              {loop.map((step) => {
                const Icon = step.icon;
                return (
                  <article key={step.number} className="loop-step">
                    <div className="loop-step-top">
                      <span className="loop-number">{step.number}</span>
                      <Icon size={24} strokeWidth={1.5} />
                    </div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </article>
                );
              })}
            </div>

            <div className="measure-specs">
              <div className="spec-copy">
                <p className="eyebrow">{t("Lo que sí puedes comprobar")}</p>
                <h3>{t("Una regla digital que no depende del ángulo de la foto.")}</h3>
                <p>
                  {t(
                    "El tiempo de vuelo da una altura física. La regla sobre el vídeo te deja ver dónde estaba el punto más alto. Si las dos cosas no cuadran, la captura se revisa antes de sacar conclusiones.",
                  )}
                </p>
                <ul className="check-list">
                  <li>
                    <Check size={16} /> {t("Salto parado y salto con carrerilla, con historial separado.")}
                  </li>
                  <li>
                    <Check size={16} /> {t("Regla en centímetros y comparación contra tu mejor marca.")}
                  </li>
                  <li>
                    <Check size={16} /> {t("Guía de encuadre, luz y distancia para repetir la medida.")}
                  </li>
                  <li>
                    <Check size={16} /> {t("Detección de registros incoherentes antes del análisis.")}
                  </li>
                </ul>
              </div>
              <div className="spec-demo" aria-label={t("Ejemplo de ficha de salto")}>
                <div className="spec-demo-head">
                  <span className="badge badge-accent">{t("Con carrerilla")}</span>
                  <span className="tiny muted">{t("hace 2 días · vídeo 60 fps")}</span>
                </div>
                <div className="spec-demo-number">
                  <span>55</span>
                  <small>{locale === "en" ? ".6 cm" : ",6 cm"}</small>
                </div>
                <div className="spec-demo-scale">
                  <span>0</span>
                  <div className="spec-demo-bar">
                    <span style={{ width: "69.5%" }} />
                  </div>
                  <span>80</span>
                </div>
                <div className="spec-demo-stats">
                  <div>
                    <span>{t("Tiempo de vuelo")}</span>
                    <strong>674 ms</strong>
                  </div>
                  <div>
                    <span>{t("Percentil")}</span>
                    <strong>84</strong>
                  </div>
                  <div>
                    <span>{t("Mejor marca")}</span>
                    <strong>{locale === "en" ? "+0.0 cm" : "+0,0 cm"}</strong>
                  </div>
                </div>
                <div className="spec-demo-note">
                  <Gauge size={16} />
                  <p>{t("La altura y el tiempo de vuelo cuadran. Registro válido para comparar.")}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section analysis-band" id="aprendizaje">
          <div className="shell analysis-grid">
            <div className="analysis-copy">
              <p className="eyebrow">{t("Análisis técnico")}</p>
              <h2>{t("El vídeo no te va a decir que saltes más fuerte. Te va a decir por qué no lo haces.")}</h2>
              <p className="lede">
                {t(
                  "Cada análisis prioriza lo que más te está frenando: penúltimo paso, bloqueo de tobillo, profundidad, brazos o aterrizaje. Con un ejercicio por punto y una referencia visual.",
                )}
              </p>
              <ul className="feature-list">
                <li>
                  <div className="feature-icon">
                    <Camera size={18} />
                  </div>
                  <div>
                    <strong>{t("Vídeo con contexto")}</strong>
                    <p>
                      {t(
                        "Sube el clip o gríbalo desde el móvil. La marca de despegue y aterrizaje se guarda con el intento.",
                      )}
                    </p>
                  </div>
                </li>
                <li>
                  <div className="feature-icon">
                    <Sparkles size={18} />
                  </div>
                  <div>
                    <strong>{t("Hallazgos priorizados")}</strong>
                    <p>
                      {t(
                        "No una lista de veinte cosas. Las tres que más centímetros te están costando, con severidad.",
                      )}
                    </p>
                  </div>
                </li>
                <li>
                  <div className="feature-icon">
                    <LineChart size={18} />
                  </div>
                  <div>
                    <strong>{t("Comparativa antes / después")}</strong>
                    <p>
                      {t(
                        "El análisis se cruza con tu historial para saber si la corrección está funcionando.",
                      )}
                    </p>
                  </div>
                </li>
              </ul>
              <Link href="/registro" className="btn btn-primary">
                {t("Analizar un salto")} <ArrowUpRight size={17} />
              </Link>
            </div>

            <div className="analysis-card">
              <div className="analysis-card-head">
                <div>
                  <span className="analysis-label">{t("Análisis · salto con carrerilla")}</span>
                  <h3>{t("Diagnóstico técnico")}</h3>
                </div>
                <div className="score-ring" style={{ "--score": 78 } as React.CSSProperties}>
                  <span>78</span>
                  <small>/100</small>
                </div>
              </div>
              <p className="analysis-summary">
                {t(
                  "55,6 cm. El salto está por encima de tu referencia. El siguiente centímetro no es más fuerza: es ordenar el penúltimo paso y sostener el bloqueo.",
                )}
              </p>
              <div className="analysis-findings">
                <div className="finding">
                  <span className="finding-sev sev-alta">{t("Alta")}</span>
                  <div>
                    <strong>{t("Penúltimo paso largo")}</strong>
                    <p>{t("El apoyo previo frena la cadera. Acórtalo y baja el centro de gravedad.")}</p>
                  </div>
                </div>
                <div className="finding">
                  <span className="finding-sev sev-media">{t("Media")}</span>
                  <div>
                    <strong>{t("Tobillo blando en el despegue")}</strong>
                    <p>{t("Parte de la fuerza se queda en el suelo. Isométrico y saltos de tobillo.")}</p>
                  </div>
                </div>
                <div className="finding">
                  <span className="finding-sev sev-baja">{t("Baja")}</span>
                  <div>
                    <strong>{t("Recepción ruidosa")}</strong>
                    <p>{t("Reparte el impacto en tobillo, rodilla y cadera. Diez aterrizajes lentos.")}</p>
                  </div>
                </div>
              </div>
              <div className="analysis-foot">
                <span>
                  <BadgeCheck size={15} /> {t("Medición coherente")}
                </span>
                <Link href="/registro">
                  {t("Ver el plan")} <ChevronRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="section section-rule">
          <div className="shell">
            <div className="section-head split-head">
              <div>
                <p className="eyebrow">Marketplace</p>
                <h2>{t("Ojos expertos, con certificación que se puede comprobar.")}</h2>
              </div>
              <div className="head-aside">
                <p>
                  {t(
                    "Cada entrenador pasa por revisión de certificación federativa antes de publicarse. Después de la sesión, la valoración es obligatoria para quien quiere seguir reservando.",
                  )}
                </p>
                <Link href="/entrenadores" className="link-arrow">
                  {t("Ver los {n} perfiles", { n: trainers.length })} <ArrowRight size={15} />
                </Link>
              </div>
            </div>
            <div className="trainer-grid">
              {featured.map((trainer) => (
                <TrainerCard key={trainer.id} trainer={trainer} />
              ))}
            </div>
            <div className="trust-strip">
              <span>
                <ShieldCheck size={17} /> {t("Certificación revisada por el equipo")}
              </span>
              <span>
                <BadgeCheck size={17} /> {t("Reseñas solo tras sesión completada")}
              </span>
              <span>
                <Gauge size={17} /> {t("Pago protegido con Stripe")}
              </span>
            </div>
          </div>
        </section>

        <section className="section section-rule learning-band">
          <div className="shell">
            <div className="section-head split-head">
              <div>
                <p className="eyebrow">{t("Aprendizaje")}</p>
                <h2>{t("La técnica se aprende. La potencia se programa. Las dos se miden.")}</h2>
              </div>
              <div className="head-aside">
                <p>
                  {t(
                    "Biblioteca por nivel, planes de varias semanas y tareas cortas. Sin cursos de cuarenta horas que no termina nadie.",
                  )}
                </p>
                <Link href="/registro" className="link-arrow">
                  {t("Abrir la biblioteca")} <ArrowRight size={15} />
                </Link>
              </div>
            </div>
            <div className="lesson-grid">
              {lessons.slice(0, 3).map((lesson) => (
                <article key={lesson.slug} className="lesson-card">
                  <div className="lesson-card-top">
                    <span className="badge badge-soft">{t(lesson.level)}</span>
                    <span className="tiny muted">{lesson.minutes} min</span>
                  </div>
                  <h3>{t(lesson.title)}</h3>
                  <p>{t(lesson.summary)}</p>
                  <span className="lesson-category">
                    <GraduationCap size={15} /> {t(lesson.category)}
                  </span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section-tight">
          <div className="shell">
            <div className="cta-band">
              <div className="cta-band-copy">
                <p className="eyebrow">{t("Empieza gratis")}</p>
                <h2>{t("Tu primer salto medido cabe en cinco minutos.")}</h2>
                <p>
                  {t(
                    "Crea la cuenta, sube un vídeo y guarda el intento. Sin tarjeta. El análisis técnico incluido te dice por dónde empezar.",
                  )}
                </p>
              </div>
              <div className="cta-band-actions">
                <Link href="/registro" className="btn btn-primary btn-lg">
                  {t("Crear cuenta")} <ArrowUpRight size={18} />
                </Link>
                <Link href="/precios" className="btn btn-outline btn-lg">
                  {t("Ver precios")}
                </Link>
              </div>
              <div className="cta-ticks" aria-hidden="true">
                {Array.from({ length: 24 }, (_, index) => (
                  <span key={index} className={index % 5 === 0 ? "major" : ""} />
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
