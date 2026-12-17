import Link from "next/link";
import { ArrowUpRight as Arrow } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { GoogleButton } from "@/components/google-button";
import { registerAction } from "@/app/actions/auth";
import { googleEnabled } from "@/lib/google";
import { authErrorMessage } from "@/lib/auth-errors";
import { isDemoMode } from "@/lib/env";
import { getT } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("Crear cuenta") };
}

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { t } = await getT();
  const params = await searchParams;
  const google = isDemoMode() || googleEnabled();
  const errorMessage = authErrorMessage(params.error, t);
  return (
    <AuthShell title={t("Cinco minutos y un salto.")} subtitle={t("Crear cuenta")}>
      {errorMessage && <div className="form-error">{errorMessage}</div>}
      {google && (
        <>
          <GoogleButton label={t("Registrarme con Google")} next="/app?bienvenida=1" />
          <div className="auth-divider">
            <span>{t("o con tu correo")}</span>
          </div>
        </>
      )}
      <form action={registerAction} className="form-grid">
        <label className="field">
          <span>{t("Nombre y apellidos")}</span>
          <input
            type="text"
            name="fullName"
            autoComplete="name"
            required
            minLength={2}
            placeholder={t("Cómo quieres aparecer")}
          />
        </label>
        <label className="field">
          <span>{t("Correo")}</span>
          <input type="email" name="email" autoComplete="email" required placeholder="tu@correo.com" />
        </label>
        <label className="field">
          <span>{t("Contraseña")}</span>
          <input
            type="password"
            name="password"
            autoComplete="new-password"
            required
            minLength={8}
            placeholder={t("Mínimo 8 caracteres")}
          />
        </label>
        <label className="checkbox">
          <input type="checkbox" name="accepted" required />
          <span>
            {t(
              "Acepto las condiciones y el tratamiento de mis datos y vídeos para el análisis del salto. Puedo eliminar mis registros desde ajustes.",
            )}
          </span>
        </label>
        <button type="submit" className="btn btn-primary btn-lg btn-block">
          {t("Crear cuenta")} <Arrow size={17} />
        </button>
        <p className="field-hint">
          {t("Gratis. Sin tarjeta. El plan Base incluye 3 análisis técnicos al mes.")}
        </p>
      </form>

      <p className="auth-switch">
        {t("Ya tengo cuenta.")} <Link href="/acceder">{t("Entrar")}</Link>
      </p>
    </AuthShell>
  );
}
