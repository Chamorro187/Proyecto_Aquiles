import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Wordmark } from "@/components/wordmark";
import { ThemeToggle } from "@/components/theme-toggle";

export function AuthShell({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <div className="auth-aside-top">
          <Wordmark />
          <ThemeToggle compact />
        </div>
        <div className="auth-aside-copy">
          <p className="eyebrow">Aquiles</p>
          <h1>No hay techo. Solo récords.</h1>
          <p>
            El salto se mide. La mejora se programa. Un sitio para saber cuánto saltas, por qué no
            saltas más y con quién corregirlo.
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
        <p className="auth-aside-foot">Medición · técnica · entrenadores certificados</p>
      </aside>

      <main className="auth-main">
        <div className="auth-main-top">
          <Link href="/" className="back-link">
            <ArrowLeft size={15} /> Volver
          </Link>
          <span className="tiny muted">Proyecto Aquiles · 2026</span>
        </div>
        <div className="auth-card">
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
