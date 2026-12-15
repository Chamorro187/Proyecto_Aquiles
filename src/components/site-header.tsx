import Link from "next/link";
import { ArrowUpRight, LayoutDashboard, LogOut, Settings } from "lucide-react";
import { Wordmark } from "./wordmark";
import { ThemeToggle } from "./theme-toggle";
import { getCurrentUser, isPro } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export async function SiteHeader() {
  const user = await getCurrentUser();
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Wordmark />
        <nav className="main-nav" aria-label="Navegación principal">
          <Link href="/entrenadores">Entrenadores</Link>
          <Link href="/#medicion">Medición</Link>
          <Link href="/#aprendizaje">Aprendizaje</Link>
          <Link href="/precios">Precios</Link>
        </nav>
        <div className="header-actions">
          <ThemeToggle compact />
          {user ? (
            <details className="user-menu">
              <summary className="user-summary">
                <span className="avatar avatar-sm">{initials(user.fullName)}</span>
                <span className="user-summary-name">{user.fullName.split(" ")[0]}</span>
                {isPro(user) && <span className="pro-dot" title="Pro">PRO</span>}
              </summary>
              <div className="user-popover">
                <span className="popover-email">{user.email}</span>
                <Link href="/app">
                  <LayoutDashboard size={16} /> Panel
                </Link>
                <Link href="/app/ajustes">
                  <Settings size={16} /> Ajustes
                </Link>
                <form action={logoutAction}>
                  <button type="submit" className="popover-button">
                    <LogOut size={16} /> Cerrar sesión
                  </button>
                </form>
              </div>
            </details>
          ) : (
            <>
              <Link href="/acceder" className="btn btn-ghost btn-sm">
                Entrar
              </Link>
              <Link href="/registro" className="btn btn-primary btn-sm">
                Empezar <ArrowUpRight size={15} />
              </Link>
            </>
          )}
        </div>
        <details className="mobile-nav">
          <summary aria-label="Abrir menú">
            <span />
            <span />
            <span />
          </summary>
          <div className="mobile-nav-panel">
            <Link href="/entrenadores">Entrenadores</Link>
            <Link href="/#medicion">Medición</Link>
            <Link href="/#aprendizaje">Aprendizaje</Link>
            <Link href="/precios">Precios</Link>
            {user ? (
              <>
                <Link href="/app">Ir al panel</Link>
                <form action={logoutAction}>
                  <button type="submit">Cerrar sesión</button>
                </form>
              </>
            ) : (
              <>
                <Link href="/acceder">Entrar</Link>
                <Link href="/registro">Crear cuenta</Link>
              </>
            )}
          </div>
        </details>
      </div>
    </header>
  );
}
