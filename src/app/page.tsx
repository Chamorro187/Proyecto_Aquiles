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
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { HeroRuler } from "@/components/hero-ruler";
import { TrainerCard } from "@/components/trainer-card";
import { getPublicStats, listLessons, listTrainers } from "@/lib/data";
import { number } from "@/lib/format";

export const dynamic = "force-dynamic";

const loop = [
  {
    number: "01",
    title: "Mide",
    text: "Graba el salto con el móvil. Marca despegue y aterrizaje. La altura sale en centímetros, con regla digital y tiempo de vuelo.",
    icon: Ruler,
  },
  {
    number: "02",
    title: "Analiza",
    text: "El análisis cruza altura, vídeo y tu historial para señalar el fallo que más centímetros te está costando. Sin recetas genéricas.",
    icon: ScanLine,
  },
  {
    number: "03",
    title: "Corrige",
    text: "Sales con una tarea concreta, un vídeo de referencia y un entrenador certificado si necesitas ojos expertos.",
    icon: Target,
  },
];

export default async function HomePage() {
  const [stats, trainers, lessons] = await Promise.all([
    getPublicStats(),
    listTrainers(),
    listLessons(),
  ]);
  const featured = trainers.slice(0, 3);

  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="hero-inner">
            <div className="hero-copy">
              <p className="hero-kicker">
                <span className="live-dot" /> Medición, técnica y entrenadores en un solo sitio
              </p>
              <h1>
                Salta
                <br />
                más
                <br />
                alto<span className="hero-period">.</span>
              </h1>
              <p className="hero-slogan">
                No hay techo. <span>Solo récords.</span>
              </p>
              <p className="hero-lede">
                Mide tu salto en centímetros, entiende qué falla en el vídeo y trabaja con un
                entrenador con certificación federativa. Sin cábalas y sin planes de fotocopia.
              </p>
              <div className="hero-cta">
                <Link href="/registro" className="btn btn-primary btn-lg">
                  Medir mi primer salto <ArrowUpRight size={18} />
                </Link>
                <Link href="/entrenadores" className="btn btn-outline btn-lg">
                  Buscar entrenador
                </Link>
              </div>
              <dl className="hero-facts">
                <div>
                  <dt>{number(stats.jumps)}+</dt>
                  <dd>saltos medidos en la plataforma</dd>
                </div>
                <div>
                  <dt>{stats.trainers}</dt>
                  <dd>entrenadores con certificación verificada</dd>
                </div>
                <div>
                  <dt>{stats.rating.toFixed(1)}/5</dt>
                  <dd>valoración media tras las sesiones</dd>
                </div>
              </dl>
            </div>
            <HeroRuler />
          </div>
        </section>

        <div className="stat-strip">
          <div>
            <span>Dos modalidades</span>
            <strong>Parado y con carrerilla</strong>
          </div>
          <div>
            <span>Medida real</span>
            <strong>Centímetros, no sensaciones</strong>
          </div>
          <div>
            <span>Análisis</span>
            <strong>Vídeo + historial + IA</strong>
          </div>
          <div>
            <span>Confianza</span>
            <strong>Certificación federativa</strong>
          </div>
        </div>

        <section className="section section-rule" id="medicion">
          <div className="shell">
            <div className="section-head split-head">
              <div>
                <p className="eyebrow">Medición de salto</p>
                <h2>
                  La altura no lo cuenta
                  <br />
                  todo. Pero es un buen sitio
                  <br />
                  para empezar.
                </h2>
              </div>
              <div className="head-aside">
                <p>
                  Aquiles mide salto parado y salto con carrerilla sobre el vídeo. Tú marcas los
                  fotogramas; la herramienta calcula la altura y guarda el intento.
                </p>
                <Link href="/registro" className="link-arrow">
                  Probar la medición <ArrowRight size={15} />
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
                <p className="eyebrow">Lo que sí puedes comprobar</p>
                <h3>Una regla digital que no depende del ángulo de la foto.</h3>
                <p>
                  El tiempo de vuelo da una altura física. La regla sobre el vídeo te deja ver
                  dónde estaba el punto más alto. Si las dos cosas no cuadran, la captura se
                  revisa antes de sacar conclusiones.
                </p>
                <ul className="check-list">
                  <li>
                    <Check size={16} /> Salto parado y salto con carrerilla, con historial separado.
                  </li>
                  <li>
                    <Check size={16} /> Regla en centímetros y comparación contra tu mejor marca.
                  </li>
                  <li>
                    <Check size={16} /> Guía de encuadre, luz y distancia para repetir la medida.
                  </li>
                  <li>
                    <Check size={16} /> Detección de registros incoherentes antes del análisis.
                  </li>
                </ul>
              </div>
              <div className="spec-demo" aria-label="Ejemplo de ficha de salto">
                <div className="spec-demo-head">
                  <span className="badge badge-accent">Con carrerilla</span>
                  <span className="tiny muted">hace 2 días · vídeo 60 fps</span>
                </div>
                <div className="spec-demo-number">
                  <span>55</span>
                  <small>,6 cm</small>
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
                    <span>Tiempo de vuelo</span>
                    <strong>674 ms</strong>
                  </div>
                  <div>
                    <span>Percentil</span>
                    <strong>84</strong>
                  </div>
                  <div>
                    <span>Mejor marca</span>
                    <strong>+0,0 cm</strong>
                  </div>
                </div>
                <div className="spec-demo-note">
                  <Gauge size={16} />
                  <p>La altura y el tiempo de vuelo cuadran. Registro válido para comparar.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section analysis-band" id="aprendizaje">
          <div className="shell analysis-grid">
            <div className="analysis-copy">
              <p className="eyebrow">Análisis técnico</p>
              <h2>El vídeo no te va a decir que saltes más fuerte. Te va a decir por qué no lo haces.</h2>
              <p className="lede">
                Cada análisis prioriza lo que más te está frenando: penúltimo paso, bloqueo de
                tobillo, profundidad, brazos o aterrizaje. Con un ejercicio por punto y una
                referencia visual.
              </p>
              <ul className="feature-list">
                <li>
                  <div className="feature-icon">
                    <Camera size={18} />
                  </div>
                  <div>
                    <strong>Vídeo con contexto</strong>
                    <p>Sube el clip o grábalo desde el móvil. La marca de despegue y aterrizaje se guarda con el intento.</p>
                  </div>
                </li>
                <li>
                  <div className="feature-icon">
                    <Sparkles size={18} />
                  </div>
                  <div>
                    <strong>Hallazgos priorizados</strong>
                    <p>No una lista de veinte cosas. Las tres que más centímetros te están costando, con severidad.</p>
                  </div>
                </li>
                <li>
                  <div className="feature-icon">
                    <LineChart size={18} />
                  </div>
                  <div>
                    <strong>Comparativa antes / después</strong>
                    <p>El análisis se cruza con tu historial para saber si la corrección está funcionando.</p>
                  </div>
                </li>
              </ul>
              <Link href="/registro" className="btn btn-primary">
                Analizar un salto <ArrowUpRight size={17} />
              </Link>
            </div>

            <div className="analysis-card">
              <div className="analysis-card-head">
                <div>
                  <span className="analysis-label">Análisis · salto con carrerilla</span>
                  <h3>Diagnóstico técnico</h3>
                </div>
                <div className="score-ring" style={{ "--score": 78 } as React.CSSProperties}>
                  <span>78</span>
                  <small>/100</small>
                </div>
              </div>
              <p className="analysis-summary">
                55,6 cm. El salto está por encima de tu referencia. El siguiente centímetro no es
                más fuerza: es ordenar el penúltimo paso y sostener el bloqueo.
              </p>
              <div className="analysis-findings">
                <div className="finding">
                  <span className="finding-sev sev-alta">Alta</span>
                  <div>
                    <strong>Penúltimo paso largo</strong>
                    <p>El apoyo previo frena la cadera. Acórtalo y baja el centro de gravedad.</p>
                  </div>
                </div>
                <div className="finding">
                  <span className="finding-sev sev-media">Media</span>
                  <div>
                    <strong>Tobillo blando en el despegue</strong>
                    <p>Parte de la fuerza se queda en el suelo. Isométrico y saltos de tobillo.</p>
                  </div>
                </div>
                <div className="finding">
                  <span className="finding-sev sev-baja">Baja</span>
                  <div>
                    <strong>Recepción ruidosa</strong>
                    <p>Reparte el impacto en tobillo, rodilla y cadera. Diez aterrizajes lentos.</p>
                  </div>
                </div>
              </div>
              <div className="analysis-foot">
                <span>
                  <BadgeCheck size={15} /> Medición coherente
                </span>
                <Link href="/registro">
                  Ver el plan <ChevronRight size={15} />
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
                <h2>Ojos expertos, con certificación que se puede comprobar.</h2>
              </div>
              <div className="head-aside">
                <p>
                  Cada entrenador pasa por revisión de certificación federativa antes de
                  publicarse. Después de la sesión, la valoración es obligatoria para quien
                  quiere seguir reservando.
                </p>
                <Link href="/entrenadores" className="link-arrow">
                  Ver los {trainers.length} perfiles <ArrowRight size={15} />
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
                <ShieldCheck size={17} /> Certificación revisada por el equipo
              </span>
              <span>
                <BadgeCheck size={17} /> Reseñas solo tras sesión completada
              </span>
              <span>
                <Gauge size={17} /> Pago protegido con Stripe
              </span>
            </div>
          </div>
        </section>

        <section className="section section-rule learning-band">
          <div className="shell">
            <div className="section-head split-head">
              <div>
                <p className="eyebrow">Aprendizaje</p>
                <h2>La técnica se aprende. La potencia se programa. Las dos se miden.</h2>
              </div>
              <div className="head-aside">
                <p>
                  Biblioteca por nivel, planes de varias semanas y tareas cortas. Sin cursos de
                  cuarenta horas que no termina nadie.
                </p>
                <Link href="/registro" className="link-arrow">
                  Abrir la biblioteca <ArrowRight size={15} />
                </Link>
              </div>
            </div>
            <div className="lesson-grid">
              {lessons.slice(0, 3).map((lesson) => (
                <article key={lesson.slug} className="lesson-card">
                  <div className="lesson-card-top">
                    <span className="badge badge-soft">{lesson.level}</span>
                    <span className="tiny muted">{lesson.minutes} min</span>
                  </div>
                  <h3>{lesson.title}</h3>
                  <p>{lesson.summary}</p>
                  <span className="lesson-category">
                    <GraduationCap size={15} /> {lesson.category}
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
                <p className="eyebrow">Empieza gratis</p>
                <h2>Tu primer salto medido cabe en cinco minutos.</h2>
                <p>
                  Crea la cuenta, sube un vídeo y guarda el intento. Sin tarjeta. El análisis
                  técnico incluido te dice por dónde empezar.
                </p>
              </div>
              <div className="cta-band-actions">
                <Link href="/registro" className="btn btn-primary btn-lg">
                  Crear cuenta <ArrowUpRight size={18} />
                </Link>
                <Link href="/precios" className="btn btn-outline btn-lg">
                  Ver precios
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
