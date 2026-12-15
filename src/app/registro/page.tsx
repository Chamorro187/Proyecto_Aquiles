import Link from "next/link";
import { ArrowUpRight as Arrow } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { GoogleButton } from "@/components/google-button";
import { registerAction } from "@/app/actions/auth";
import { googleEnabled } from "@/lib/google";

export const dynamic = "force-dynamic";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const google = googleEnabled();
  return (
    <AuthShell title="Cinco minutos y un salto." subtitle="Crear cuenta">
      {params.error && <div className="form-error">{params.error}</div>}
      {google && (
        <>
          <GoogleButton label="Registrarme con Google" />
          <div className="auth-divider">
            <span>o con tu correo</span>
          </div>
        </>
      )}
      <form action={registerAction} className="form-grid">
        <label className="field">
          <span>Nombre y apellidos</span>
          <input
            type="text"
            name="fullName"
            autoComplete="name"
            required
            minLength={2}
            placeholder="Cómo quieres aparecer"
          />
        </label>
        <label className="field">
          <span>Correo</span>
          <input type="email" name="email" autoComplete="email" required placeholder="tu@correo.com" />
        </label>
        <label className="field">
          <span>Contraseña</span>
          <input
            type="password"
            name="password"
            autoComplete="new-password"
            required
            minLength={8}
            placeholder="Mínimo 8 caracteres"
          />
        </label>
        <label className="checkbox">
          <input type="checkbox" name="accepted" required />
          <span>
            Acepto las condiciones y el tratamiento de mis datos y vídeos para el análisis del
            salto. Puedo eliminar mis registros desde ajustes.
          </span>
        </label>
        <button type="submit" className="btn btn-primary btn-lg btn-block">
          Crear cuenta <Arrow size={17} />
        </button>
        <p className="field-hint">
          Gratis. Sin tarjeta. El plan Base incluye 3 análisis técnicos al mes.
        </p>
      </form>

      <p className="auth-switch">
        Ya tengo cuenta. <Link href="/acceder">Entrar</Link>
      </p>
    </AuthShell>
  );
}
