import Link from "next/link";
import { ArrowUpRight, LockKeyhole } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { GoogleButton } from "@/components/google-button";
import { loginAction } from "@/app/actions/auth";
import { demoCredentials } from "@/lib/seed";
import { isDemoMode } from "@/lib/env";
import { googleEnabled } from "@/lib/google";
import { authErrorMessage } from "@/lib/auth-errors";
import { safeNextPath } from "@/lib/safe-next";
import { getT } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("Acceso") };
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; mensaje?: string; next?: string; email?: string }>;
}) {
  const { t } = await getT();
  const params = await searchParams;
  const next = safeNextPath(params.next, "/app");
  const demo = isDemoMode();
  const google = demo || googleEnabled();
  const prefillEmail = params.email && params.mensaje === "verificado" ? params.email : "";
  const errorMessage = authErrorMessage(params.error, t);

  return (
    <AuthShell title={t("Vuelve a tu salto.")} subtitle={t("Acceso")}>
      {errorMessage && <div className="form-error">{errorMessage}</div>}
      {params.mensaje === "verificado" && (
        <div className="form-ok">
          {t("Cuenta verificada. Ya puedes entrar.")}
        </div>
      )}
      {params.mensaje === "revisa-correo" && (
        <div className="form-ok">
          {t("Te hemos enviado un correo para confirmar la cuenta. Revisa también la carpeta de spam.")}
        </div>
      )}
      {params.mensaje === "demo-reiniciado" && (
        <div className="form-ok">{t("Los datos de demostración se han restaurado.")}</div>
      )}

      {google && (
        <>
          <GoogleButton label={t("Continuar con Google")} next={next} />
          <div className="auth-divider">
            <span>{t("o con tu correo")}</span>
          </div>
        </>
      )}

      <form action={loginAction} className="form-grid">
        <input type="hidden" name="next" value={next} />
        <label className="field">
          <span>{t("Correo")}</span>
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            placeholder="tu@correo.com"
            defaultValue={prefillEmail}
          />
        </label>
        <label className="field">
          <span>{t("Contraseña")}</span>
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
            minLength={8}
          />
        </label>
        <div className="auth-row">
          <span className="field-hint">
            <LockKeyhole size={13} /> {t("Conexión cifrada")}
          </span>
          <Link href="/recuperar" className="small link-plain">
            {t("He olvidado la contraseña")}
          </Link>
        </div>
        <button type="submit" className="btn btn-primary btn-lg btn-block">
          {t("Entrar")} <ArrowUpRight size={17} />
        </button>
      </form>

      <p className="auth-switch">
        {t("¿Sin cuenta?")} <Link href="/registro">{t("Crear una ahora")}</Link>
      </p>

      {demo && (
        <div className="demo-accounts">
          <div className="demo-accounts-head">
            <span>{t("Modo demo")}</span>
            <span className="tiny">{t("Datos locales · sin Supabase")}</span>
          </div>
          <p className="tiny muted">
            {t("Entra con un clic. Cada perfil tiene su panel, sus reservas y sus permisos.")}
          </p>
          <div className="demo-accounts-grid">
            {demoCredentials().map((account) => (
              <form action={loginAction} key={account.email}>
                <input type="hidden" name="email" value={account.email} />
                <input type="hidden" name="password" value={account.password} />
                <input type="hidden" name="next" value={next} />
                <input type="hidden" name="demo" value="1" />
                <button type="submit" className="demo-account">
                  <b>{t(account.role)}</b>
                  <span>{account.email}</span>
                </button>
              </form>
            ))}
          </div>
        </div>
      )}
    </AuthShell>
  );
}
