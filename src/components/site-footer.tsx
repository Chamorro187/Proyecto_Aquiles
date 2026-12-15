import Link from "next/link";
import { Wordmark } from "./wordmark";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-brand">
          <Wordmark />
          <p className="footer-slogan">No hay techo. Solo récords.</p>
          <p>
            Medición objetiva, técnica corregida y entrenadores con certificación federativa. Sin
            humo.
          </p>
        </div>
        <div className="footer-col">
          <h3>Producto</h3>
          <Link href="/entrenadores">Entrenadores</Link>
          <Link href="/precios">Precios</Link>
          <Link href="/#medicion">Medición de salto</Link>
          <Link href="/#aprendizaje">Aprendizaje</Link>
        </div>
        <div className="footer-col">
          <h3>Cuenta</h3>
          <Link href="/acceder">Entrar</Link>
          <Link href="/registro">Crear cuenta</Link>
          <Link href="/app">Panel</Link>
          <Link href="/recuperar">Recuperar acceso</Link>
        </div>
        <div className="footer-col">
          <h3>Proyecto</h3>
          <a href="https://github.com/Dayron2701/Proyecto_Aquiles" target="_blank" rel="noreferrer">
            Repositorio
          </a>
          <span>Proyecto intermodular · 2SMR A</span>
          <span>España · 2026</span>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Aquiles</span>
        <span>Los datos de salto son orientativos, no un diagnóstico médico.</span>
      </div>
    </footer>
  );
}
