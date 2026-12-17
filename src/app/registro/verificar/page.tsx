import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, RotateCw } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { resendRegistrationAction, verifyRegistrationAction } from "@/app/actions/auth";
import { getT } from "@/lib/i18n";
import { maskEmail } from "@/lib/email";
import { getDemoCode, readChallenge } from "@/lib/two-factor";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("Verificar correo") };
}

export default async function RegisterVerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string; reenviado?: string }>;
}) {
  const { t } = await getT();
  const challenge = await readChallenge();
  if (!challenge || challenge.purpose !== "register") {
    redirect(`/registro?error=${encodeURIComponent(t("La verificación ha caducado. Entra de nuevo"))}`);
  }

  const params = await searchParams;
  const demoCode = await getDemoCode();

  return (
    <AuthShell title={t("Verifica tu correo.")} subtitle={t("Verificación de cuenta")}>
      {params.error && <div className="form-error">{params.error}</div>}
      {(params.ok === "enviado" || params.reenviado === "1") && (
        <div className="form-ok">
          {t("Código enviado. Revisa la bandeja de entrada y la carpeta de spam.")}
        </div>
      )}

      <p className="code-lede">
        {t("Hemos enviado un código de 6 dígitos a")} <b>{maskEmail(challenge.email)}</b>.{" "}
        {t("Caduca en 10 minutos.")}
      </p>

      {demoCode && (
        <div className="demo-code">
          <span>{t("Modo demo · código de verificación")}</span>
          <strong>{demoCode}</strong>
          <small>
            {t(
              "En modo demo el código se muestra aquí. Con el correo configurado llega a tu bandeja de entrada.",
            )}
          </small>
        </div>
      )}

      <form action={verifyRegistrationAction} className="form-grid">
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
          {t("Verificar cuenta")} <ArrowUpRight size={17} />
        </button>
      </form>

      <div className="code-actions">
        <form action={resendRegistrationAction}>
          <button type="submit" className="btn btn-ghost btn-sm">
            <RotateCw size={14} /> {t("Reenviar código")}
          </button>
        </form>
        <Link href="/registro" className="small link-plain">
          {t("Usar otro correo")}
        </Link>
      </div>
    </AuthShell>
  );
}
