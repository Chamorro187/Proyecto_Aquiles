import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, RotateCw } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { resendTwoFactorAction, verifyTwoFactorAction } from "@/app/actions/two-factor";
import { maskEmail } from "@/lib/email";
import { getDemoCode, readChallenge } from "@/lib/two-factor";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Verificación en dos pasos",
};

export default async function TwoFactorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const challenge = await readChallenge();
  if (!challenge) {
    redirect("/acceder?error=La%20verificaci%C3%B3n%20ha%20caducado.%20Entra%20de%20nuevo");
  }

  const params = await searchParams;
  const demoCode = await getDemoCode();

  return (
    <AuthShell title="Un paso más." subtitle="Verificación en dos pasos">
      {params.error && <div className="form-error">{params.error}</div>}
      {params.ok === "enviado" && (
        <div className="form-ok">Código enviado de nuevo. Revisa la bandeja y la carpeta de spam.</div>
      )}

      <p className="code-lede">
        Hemos enviado un código de 6 dígitos a <b>{maskEmail(challenge.email)}</b>. Caduca en 10
        minutos.
      </p>

      {demoCode && (
        <div className="demo-code">
          <span>Modo demo · código de acceso</span>
          <strong>{demoCode}</strong>
          <small>
            Sin Resend configurado el código se muestra aquí. Con la clave de Resend llega por
            correo.
          </small>
        </div>
      )}

      <form action={verifyTwoFactorAction} className="form-grid">
        <label className="field">
          <span>Código de 6 dígitos</span>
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
          Verificar y entrar <ArrowUpRight size={17} />
        </button>
      </form>

      <div className="code-actions">
        <form action={resendTwoFactorAction}>
          <button type="submit" className="btn btn-ghost btn-sm">
            <RotateCw size={14} /> Reenviar código
          </button>
        </form>
        <Link href="/acceder" className="small link-plain">
          Usar otra cuenta
        </Link>
      </div>
    </AuthShell>
  );
}
