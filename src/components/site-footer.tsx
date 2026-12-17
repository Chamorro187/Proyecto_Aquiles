import Link from "next/link";
import { Wordmark } from "./wordmark";
import { getT } from "@/lib/i18n";

export async function SiteFooter() {
  const { t } = await getT();
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-brand">
          <Wordmark />
          <p className="footer-slogan">{t("No hay techo. Solo récords.")}</p>
          <p>
            {t(
              "Medición objetiva, técnica corregida y entrenadores con certificación federativa. Sin humo.",
            )}
          </p>
        </div>
        <div className="footer-col">
          <h3>{t("Producto")}</h3>
          <Link href="/entrenadores">{t("Entrenadores")}</Link>
          <Link href="/precios">{t("Precios")}</Link>
          <Link href="/#medicion">{t("Medición de salto")}</Link>
          <Link href="/#aprendizaje">{t("Aprendizaje")}</Link>
        </div>
        <div className="footer-col">
          <h3>{t("Cuenta")}</h3>
          <Link href="/acceder">{t("Entrar")}</Link>
          <Link href="/registro">{t("Crear cuenta")}</Link>
          <Link href="/app">{t("Panel")}</Link>
          <Link href="/recuperar">{t("Recuperar acceso")}</Link>
        </div>
        <div className="footer-col">
          <h3>{t("Proyecto")}</h3>
          <a href="https://github.com/Dayron2701/Proyecto_Aquiles" target="_blank" rel="noreferrer">
            {t("Repositorio")}
          </a>
          <span>{t("Proyecto intermodular · 2SMR A")}</span>
          <span>{t("España · 2026")}</span>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Aquiles</span>
        <span>{t("Los datos de salto son orientativos, no un diagnóstico médico.")}</span>
      </div>
    </footer>
  );
}
