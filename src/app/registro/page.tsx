import Link from "next/link";
import { ArrowUpRight as Arrow, GraduationCap, ShieldCheck } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { GoogleButton } from "@/components/google-button";
import { RoleTabs } from "@/components/role-tabs";
import { CertificationField } from "@/components/certification-field";
import { TrainerProfileFields } from "@/components/trainer-profile-fields";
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
  searchParams: Promise<{ error?: string; rol?: string }>;
}) {
  const { t } = await getT();
  const params = await searchParams;
  const isTrainer = params.rol === "entrenador";
  const role: "player" | "trainer" = isTrainer ? "trainer" : "player";
  const google = !isTrainer && (isDemoMode() || googleEnabled());
  const errorMessage = authErrorMessage(params.error, t);

  return (
    <AuthShell
      title={isTrainer ? t("Cinco minutos y tu título.") : t("Cinco minutos y un salto.")}
      subtitle={isTrainer ? t("Crear cuenta de entrenador") : t("Crear cuenta")}
      wide={isTrainer}
    >
      <RoleTabs basePath="/registro" active={role} />

      {errorMessage && <div className="form-error">{errorMessage}</div>}

      {isTrainer && (
        <div className="auth-role-note">
          <GraduationCap size={18} />
          <p>
            {t(
              "Alta de entrenador: sube tu título desde el principio. El perfil queda pendiente de verificación y no recibe reservas hasta que un administrador lo apruebe.",
            )}
          </p>
        </div>
      )}

      {google && (
        <>
          <GoogleButton label={t("Registrarme con Google")} next="/app?bienvenida=1" />
          <div className="auth-divider">
            <span>{t("o con tu correo")}</span>
          </div>
        </>
      )}

      <form action={registerAction} className="form-grid">
        <input type="hidden" name="role" value={isTrainer ? "entrenador" : "jugador"} />

        {isTrainer && <CertificationField />}

        <div className={isTrainer ? "form-two" : undefined}>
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
        </div>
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

        {isTrainer && (
          <fieldset className="form-fieldset">
            <legend>
              <ShieldCheck size={15} /> {t("Datos profesionales")}
            </legend>

            <TrainerProfileFields />
          </fieldset>
        )}

        <label className="checkbox">
          <input type="checkbox" name="accepted" required />
          <span>
            {isTrainer
              ? t(
                  "Acepto las condiciones y el tratamiento de mis datos, mi título y mis vídeos para el análisis del salto. Puedo eliminar mis registros desde ajustes.",
                )
              : t(
                  "Acepto las condiciones y el tratamiento de mis datos y vídeos para el análisis del salto. Puedo eliminar mis registros desde ajustes.",
                )}
          </span>
        </label>
        <button type="submit" className="btn btn-primary btn-lg btn-block">
          {isTrainer ? t("Crear cuenta de entrenador") : t("Crear cuenta")} <Arrow size={17} />
        </button>
        <p className="field-hint">
          {isTrainer
            ? t(
                "Tu cuenta queda pendiente de revisión del título. Entrarás directamente al panel de entrenador.",
              )
            : t("Gratis. Sin tarjeta. El plan Base incluye 3 análisis técnicos al mes.")}
        </p>
      </form>

      <p className="auth-switch">
        {t("Ya tengo cuenta.")}{" "}
        <Link href={isTrainer ? "/acceder?rol=entrenador" : "/acceder?rol=jugador"}>{t("Entrar")}</Link>
      </p>
    </AuthShell>
  );
}
