import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Wordmark } from "@/components/wordmark";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageToggle } from "@/components/language-toggle";
import { getT } from "@/lib/i18n";

export async function AuthShell({
  children,
  title,
  subtitle,
  wide = false,
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  /** Formularios largos (alta de entrenador con título y datos profesionales). */
  wide?: boolean;
}) {
  const { t } = await getT();
  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <div className="auth-aside-top">
          <Wordmark />
          <div className="auth-aside-tools">
            <LanguageToggle />
            <ThemeToggle compact />
          </div>
        </div>
        <div className="auth-aside-copy">
          <p className="eyebrow">Aquiles</p>
          <h1>{t("No hay techo. Solo récords.")}</h1>
          <p>
            {t(
              "El salto se mide. La mejora se programa. Un sitio para saber cuánto saltas, por qué no saltas más y con quién corregirlo.",
            )}
          </p>
        </div>
        <div className="auth-ruler" aria-hidden="true">
          {Array.from({ length: 21 }, (_, index) => (
            <span key={index} className={index % 5 === 0 ? "major" : ""} />
          ))}
          <div className="auth-ruler-line">
            <b>54,2</b>
            <span>cm</span>
          </div>
        </div>
        <p className="auth-aside-foot">{t("Medición · técnica · entrenadores certificados")}</p>
      </aside>

      <main className="auth-main">
        <div className="auth-main-top">
          <Link href="/" className="back-link">
            <ArrowLeft size={15} /> {t("Volver")}
          </Link>
          <span className="tiny muted">{t("Proyecto Aquiles · 2026")}</span>
        </div>
        <div className={wide ? "auth-card auth-card-wide" : "auth-card"}>
          <header>
            <p className="eyebrow">{subtitle}</p>
            <h2>{title}</h2>
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}
