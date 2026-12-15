import Link from "next/link";
import {
  BadgeCheck,
  CircleAlert,
  KeyRound,
  LogOut,
  Mail,
  Palette,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { requireUser, isPro } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import { changePasswordAction } from "@/app/actions/learning";
import { updateProfileAction } from "@/app/actions/jumps";
import { toggleTwoFactorAction } from "@/app/actions/two-factor";
import { dateLong } from "@/lib/format";
import { ThemeToggle } from "@/components/theme-toggle";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Ajustes",
};

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const user = await requireUser("/app/ajustes");
  const params = await searchParams;
  const pro = isPro(user);

  const okMessages: Record<string, string> = {
    perfil: "Perfil actualizado.",
    password: "Contraseña actualizada.",
    "2fa-on": "Verificación en dos pasos activada. La próxima vez te pediremos un código.",
    "2fa-off": "Verificación en dos pasos desactivada.",
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Cuenta</p>
          <h1>Ajustes.</h1>
          <p className="page-sub">
            Tus datos de atleta, la contraseña y el tema de la interfaz. Los cambios de perfil se
            aplican al panel y a los análisis.
          </p>
        </div>
      </header>

      {params.ok && <div className="form-ok">{okMessages[params.ok] ?? "Cambios guardados."}</div>}
      {params.error && <div className="form-error">{params.error}</div>}

      <div className="settings-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">Perfil de atleta</p>
              <h2>Datos que usa el análisis</h2>
            </div>
            <UserRound size={19} className="panel-icon" />
          </div>

          <form action={updateProfileAction} className="form-grid">
            <label className="field">
              <span>Nombre y apellidos</span>
              <input type="text" name="fullName" defaultValue={user.fullName} required minLength={2} />
            </label>

            <div className="form-row">
              <label className="field">
                <span>Altura (cm)</span>
                <input
                  type="number"
                  name="heightCm"
                  defaultValue={user.heightCm ?? ""}
                  min={100}
                  max={250}
                  placeholder="Ej. 182"
                />
              </label>
              <label className="field">
                <span>Nivel</span>
                <select name="level" defaultValue={user.level}>
                  <option value="Principiante">Principiante</option>
                  <option value="Intermedio">Intermedio</option>
                  <option value="Avanzado">Avanzado</option>
                </select>
              </label>
            </div>

            <label className="field">
              <span>Objetivo</span>
              <input
                type="text"
                name="goal"
                defaultValue={user.goal ?? ""}
                maxLength={120}
                placeholder="Ej. Llegar a 60 cm con carrerilla"
              />
            </label>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                Guardar perfil
              </button>
              <span className="tiny muted">El nivel y la altura ajustan la referencia del análisis.</span>
            </div>
          </form>
        </section>

        <aside className="settings-aside">
          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="panel-kicker">Cuenta</p>
                <h2>Identidad</h2>
              </div>
            </div>
            <dl className="account-list">
              <div>
                <dt>
                  <Mail size={14} /> Correo
                </dt>
                <dd>{user.email}</dd>
              </div>
              <div>
                <dt>
                  <ShieldCheck size={14} /> Rol
                </dt>
                <dd>{user.role === "admin" ? "Administrador" : user.role === "trainer" ? "Entrenador" : "Jugador"}</dd>
              </div>
              <div>
                <dt>
                  <BadgeCheck size={14} /> Plan
                </dt>
                <dd>{pro ? "Pro" : "Base"}</dd>
              </div>
              <div>
                <dt>
                  <CircleAlert size={14} /> Alta
                </dt>
                <dd>{dateLong(user.createdAt)}</dd>
              </div>
            </dl>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="panel-kicker">Seguridad</p>
                <h2>Verificación en dos pasos</h2>
              </div>
              <ShieldCheck size={19} className="panel-icon" />
            </div>
            <p className="small muted">
              Además de la contraseña, te enviamos un código de 6 dígitos por correo con Resend.
              Sin clave de Resend, el código se muestra en la pantalla de acceso en modo demo.
            </p>
            <form action={toggleTwoFactorAction} className="twofa-row">
              <span className={`badge ${user.twoFactorEnabled ? "badge-verified" : "badge-soft"}`}>
                {user.twoFactorEnabled ? "Activa" : "Inactiva"}
              </span>
              <input type="hidden" name="enabled" value={user.twoFactorEnabled ? "0" : "1"} />
              <button
                type="submit"
                className={`btn btn-sm ${user.twoFactorEnabled ? "btn-outline" : "btn-primary"}`}
              >
                {user.twoFactorEnabled ? "Desactivar" : "Activar"}
              </button>
            </form>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="panel-kicker">Interfaz</p>
                <h2>Tema</h2>
              </div>
              <Palette size={19} className="panel-icon" />
            </div>
            <p className="small muted">
              El modo oscuro se guarda en este navegador. El modo claro es el de por defecto.
            </p>
            <div className="theme-row">
              <ThemeToggle />
              <span className="small">Cambiar entre claro y oscuro</span>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="panel-kicker">Seguridad</p>
                <h2>Contraseña</h2>
              </div>
              <KeyRound size={19} className="panel-icon" />
            </div>
            <form action={changePasswordAction} className="form-grid">
              <label className="field">
                <span>Contraseña actual</span>
                <input type="password" name="currentPassword" autoComplete="current-password" required />
              </label>
              <label className="field">
                <span>Nueva contraseña</span>
                <input
                  type="password"
                  name="newPassword"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  placeholder="Mínimo 8 caracteres"
                />
              </label>
              <button type="submit" className="btn btn-outline">
                Cambiar contraseña
              </button>
            </form>
          </section>
        </aside>
      </div>

      <section className="panel danger-zone">
        <div>
          <p className="panel-kicker">Sesión</p>
          <h2>Salir de este dispositivo</h2>
          <p className="small muted">
            Cierra la sesión en este navegador. Los datos y el historial se quedan en tu cuenta.
          </p>
        </div>
        <div className="danger-zone-actions">
          <Link href="/app/suscripcion" className="btn btn-ghost btn-sm">
            Ver suscripción
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="btn btn-danger btn-sm">
              <LogOut size={14} /> Cerrar sesión
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
