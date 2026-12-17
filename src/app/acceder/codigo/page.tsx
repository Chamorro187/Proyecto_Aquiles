import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, RotateCw } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { resendTwoFactorAction, verifyTwoFactorAction } from "@/app/actions/two-factor";
import { maskEmail } from "@/lib/email";
import { getT } from "@/lib/i18n";
import { getDemoCode, readChallenge } from "@/lib/two-factor";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("Verificación en dos pasos") };
}

export default async function TwoFactorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const { t } = await getT();
  const challenge = await readChallenge();
  if (!challenge) {
    redirect(`/acceder?error=${encodeURIComponent(t("La verificación ha caducado. Entra de nuevo"))}`);
  }
  if (challenge.purpose === "register") {
    redirect("/registro/verificar");
  }

  const params = await searchParams;
  const demoCode = await getDemoCode();

  return (
    <AuthShell title={t("Un paso más.")} subtitle={t("Verificación en dos pasos")}>
      {params.error && <div className="form-error">{params.error}</div>}
      {params.ok === "enviado" && (
        <div className="form-ok">
          {t("Código enviado de nuevo. Revisa la bandeja y la carpeta de spam.")}
        </div>
      )}

      <p className="code-lede">
        {t("Hemos enviado un código de 6 dígitos a")} <b>{maskEmail(challenge.email)}</b>.{" "}
        {t("Caduca en 10 minutos.")}
      </p>

      {demoCode && (
        <div className="demo-code">
          <span>{t("Modo demo · código de acceso")}</span>
          <strong>{demoCode}</strong>
          <small>
            {t(
              "Sin Resend configurado el código se muestra aquí. Con la clave de Resend llega por correo.",
            )}
          </small>
        </div>
      )}

      <form action={verifyTwoFactorAction} className="form-grid">
        <label className="field">
          <span>{t("Código de 6 dígitos")}</span>
          <input
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            autoFocus
            className="code-input"
            placeholder="000000"
          />
        </label>
        <button type="submit" className="btn btn-primary btn-lg btn-block">
          {t("Verificar y entrar")} <ArrowUpRight size={17} />
        </button>
      </form>

      <div className="code-actions">
        <form action={resendTwoFactorAction}>
          <button type="submit" className="btn btn-ghost btn-sm">
            <RotateCw size={14} /> {t("Reenviar código")}
          </button>
        </form>
        <Link href="/acceder" className="small link-plain">
          {t("Usar otra cuenta")}
        </Link>
      </div>
    </AuthShell>
  );
}
