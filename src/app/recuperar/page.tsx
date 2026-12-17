import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { recoverPasswordAction } from "@/app/actions/auth";
import { getT } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("Recuperar acceso") };
}

export default async function RecoverPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; mensaje?: string }>;
}) {
  const { t } = await getT();
  const params = await searchParams;
  return (
    <AuthShell title={t("Recuperar el acceso.")} subtitle={t("Contraseña")}>
      {params.error && <div className="form-error">{params.error}</div>}
      {params.mensaje && <div className="form-ok">{params.mensaje}</div>}
      <form action={recoverPasswordAction} className="form-grid">
        <label className="field">
          <span>{t("Correo de la cuenta")}</span>
          <input type="email" name="email" autoComplete="email" required placeholder="tu@correo.com" />
        </label>
        <button type="submit" className="btn btn-primary btn-lg btn-block">
          {t("Enviar enlace")} <ArrowUpRight size={17} />
        </button>
      </form>
      <p className="auth-switch">
        <Link href="/acceder">
          <ArrowLeft size={14} /> {t("Volver al acceso")}
        </Link>
      </p>
    </AuthShell>
  );
}
