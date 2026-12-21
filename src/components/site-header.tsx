import Link from "next/link";
import { ArrowUpRight, LayoutDashboard, LogOut, Settings } from "lucide-react";
import { Wordmark } from "./wordmark";
import { ThemeToggle } from "./theme-toggle";
import { LanguageToggle } from "./language-toggle";
import { getCurrentUser, isPro } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import { getT } from "@/lib/i18n";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export async function SiteHeader() {
  const { t } = await getT();
  const user = await getCurrentUser();
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Wordmark />
        <nav className="main-nav" aria-label={t("Navegación principal")}>
          <Link href="/entrenadores">{t("Entrenadores")}</Link>
          <Link href="/#medicion">{t("Medición")}</Link>
          <Link href="/#aprendizaje">{t("Aprendizaje")}</Link>
          <Link href="/precios">{t("Precios")}</Link>
        </nav>
        <div className="header-actions">
          <LanguageToggle />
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
                  <LayoutDashboard size={16} /> {t("Panel")}
                </Link>
                <Link href="/app/ajustes">
                  <Settings size={16} /> {t("Ajustes")}
                </Link>
                <form action={logoutAction}>
                  <button type="submit" className="popover-button">
                    <LogOut size={16} /> {t("Cerrar sesión")}
                  </button>
                </form>
              </div>
            </details>
          ) : (
            <>
              <Link href="/acceder" className="btn btn-ghost btn-sm">
                {t("Entrar")}
              </Link>
              <Link href="/#empezar" className="btn btn-primary btn-sm">
                {t("Empezar")} <ArrowUpRight size={15} />
              </Link>
            </>
          )}
        </div>
        <details className="mobile-nav">
          <summary aria-label={t("Abrir menú")}>
            <span />
            <span />
            <span />
          </summary>
          <div className="mobile-nav-panel">
            <Link href="/entrenadores">{t("Entrenadores")}</Link>
            <Link href="/#medicion">{t("Medición")}</Link>
            <Link href="/#aprendizaje">{t("Aprendizaje")}</Link>
            <Link href="/precios">{t("Precios")}</Link>
            {user ? (
              <>
                <Link href="/app">{t("Ir al panel")}</Link>
                <form action={logoutAction}>
                  <button type="submit">{t("Cerrar sesión")}</button>
                </form>
              </>
            ) : (
              <>
                <Link href="/acceder">{t("Entrar")}</Link>
                <Link href="/#empezar">{t("Crear cuenta")}</Link>
              </>
            )}
          </div>
        </details>
      </div>
    </header>
  );
}
