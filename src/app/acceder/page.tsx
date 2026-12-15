import Link from "next/link";
import { ArrowUpRight, LockKeyhole } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { GoogleButton } from "@/components/google-button";
import { loginAction } from "@/app/actions/auth";
import { demoCredentials } from "@/lib/seed";
import { isDemoMode } from "@/lib/env";
import { googleEnabled } from "@/lib/google";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; mensaje?: string; next?: string }>;
}) {
  const params = await searchParams;
  const next = params.next && params.next.startsWith("/") ? params.next : "/app";
  const demo = isDemoMode();
  const google = googleEnabled();

  return (
    <AuthShell title="Vuelve a tu salto." subtitle="Acceso">
      {params.error && <div className="form-error">{params.error}</div>}
      {params.mensaje === "revisa-correo" && (
        <div className="form-ok">
          Te hemos enviado un correo para confirmar la cuenta. Revisa también la carpeta de spam.
        </div>
      )}
      {params.mensaje === "demo-reiniciado" && (
        <div className="form-ok">Los datos de demostración se han restaurado.</div>
      )}

      {google && (
        <>
          <GoogleButton />
          <div className="auth-divider">
            <span>o con tu correo</span>
          </div>
        </>
      )}

      <form action={loginAction} className="form-grid">
        <input type="hidden" name="next" value={next} />
        <label className="field">
          <span>Correo</span>
          <input type="email" name="email" autoComplete="email" required placeholder="tu@correo.com" />
        </label>
        <label className="field">
          <span>Contraseña</span>
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
            minLength={8}
            placeholder="••••••••"
          />
        </label>
        <div className="auth-row">
          <span className="field-hint">
            <LockKeyhole size={13} /> Conexión cifrada
          </span>
          <Link href="/recuperar" className="small link-plain">
            He olvidado la contraseña
          </Link>
        </div>
        <button type="submit" className="btn btn-primary btn-lg btn-block">
          Entrar <ArrowUpRight size={17} />
        </button>
      </form>

      <p className="auth-switch">
        ¿Sin cuenta? <Link href="/registro">Crear una ahora</Link>
      </p>

      {demo && (
        <div className="demo-accounts">
          <div className="demo-accounts-head">
            <span>Modo demo</span>
            <span className="tiny">Datos locales · sin Supabase</span>
          </div>
          <p className="tiny muted">
            Entra con un clic. Cada perfil tiene su panel, sus reservas y sus permisos.
          </p>
          <div className="demo-accounts-grid">
            {demoCredentials().map((account) => (
              <form action={loginAction} key={account.email}>
                <input type="hidden" name="email" value={account.email} />
                <input type="hidden" name="password" value={account.password} />
                <input type="hidden" name="next" value={next} />
                <input type="hidden" name="demo" value="1" />
                <button type="submit" className="demo-account">
                  <b>{account.role}</b>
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
