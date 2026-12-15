import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { recoverPasswordAction } from "@/app/actions/auth";

export const dynamic = "force-dynamic";

export default async function RecoverPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; mensaje?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthShell title="Recuperar el acceso." subtitle="Contraseña">
      {params.error && <div className="form-error">{params.error}</div>}
      {params.mensaje && <div className="form-ok">{params.mensaje}</div>}
      <form action={recoverPasswordAction} className="form-grid">
        <label className="field">
          <span>Correo de la cuenta</span>
          <input type="email" name="email" autoComplete="email" required placeholder="tu@correo.com" />
        </label>
        <button type="submit" className="btn btn-primary btn-lg btn-block">
          Enviar enlace <ArrowUpRight size={17} />
        </button>
      </form>
      <p className="auth-switch">
        <Link href="/acceder">
          <ArrowLeft size={14} /> Volver al acceso
        </Link>
      </p>
    </AuthShell>
  );
}
