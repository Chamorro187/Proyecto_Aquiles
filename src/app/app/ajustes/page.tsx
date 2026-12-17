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
import { dateLong, levelLabel, roleLabel } from "@/lib/format";
import { getT } from "@/lib/i18n";
import { ThemeToggle } from "@/components/theme-toggle";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("Ajustes") };
}

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { locale, t } = await getT();
  const user = await requireUser("/app/ajustes");
  const params = await searchParams;
  const pro = isPro(user);

  const okMessages: Record<string, string> = {
    perfil: t("Perfil actualizado."),
    password: t("Contraseña actualizada."),
    "2fa-on": t("Verificación en dos pasos activada. La próxima vez te pediremos un código."),
    "2fa-off": t("Verificación en dos pasos desactivada."),
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">{t("Cuenta")}</p>
          <h1>{t("Ajustes.")}</h1>
          <p className="page-sub">
            {t(
              "Tus datos de atleta, la contraseña y el tema de la interfaz. Los cambios de perfil se aplican al panel y a los análisis.",
            )}
          </p>
        </div>
      </header>

      {params.ok && <div className="form-ok">{okMessages[params.ok] ?? t("Cambios guardados.")}</div>}
      {params.error && <div className="form-error">{params.error}</div>}

      <div className="settings-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">{t("Perfil de atleta")}</p>
              <h2>{t("Datos que usa el análisis")}</h2>
            </div>
            <UserRound size={19} className="panel-icon" />
          </div>

          <form action={updateProfileAction} className="form-grid">
            <label className="field">
              <span>{t("Nombre y apellidos")}</span>
              <input type="text" name="fullName" defaultValue={user.fullName} required minLength={2} />
            </label>

            <div className="form-row">
              <label className="field">
                <span>{t("Altura (cm)")}</span>
                <input
                  type="number"
                  name="heightCm"
                  defaultValue={user.heightCm ?? ""}
                  min={100}
                  max={250}
                  placeholder={t("Ej. 182")}
                />
              </label>
              <label className="field">
                <span>{t("Nivel")}</span>
                <select name="level" defaultValue={user.level}>
                  <option value="Principiante">{t("Principiante")}</option>
                  <option value="Intermedio">{t("Intermedio")}</option>
                  <option value="Avanzado">{t("Avanzado")}</option>
                </select>
              </label>
            </div>

            <label className="field">
              <span>{t("Objetivo")}</span>
              <input
                type="text"
                name="goal"
                defaultValue={user.goal ?? ""}
                maxLength={120}
                placeholder={t("Ej. Llegar a 60 cm con carrerilla")}
              />
            </label>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {t("Guardar perfil")}
              </button>
              <span className="tiny muted">{t("El nivel y la altura ajustan la referencia del análisis.")}</span>
            </div>
          </form>
        </section>

        <aside className="settings-aside">
          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="panel-kicker">{t("Cuenta")}</p>
                <h2>{t("Identidad")}</h2>
              </div>
            </div>
            <dl className="account-list">
              <div>
                <dt>
                  <Mail size={14} /> {t("Correo")}
                </dt>
                <dd>{user.email}</dd>
              </div>
              <div>
                <dt>
                  <ShieldCheck size={14} /> {t("Rol")}
                </dt>
                <dd>{roleLabel(user.role, locale)}</dd>
              </div>
              <div>
                <dt>
                  <BadgeCheck size={14} /> {t("Plan")}
                </dt>
                <dd>{pro ? "Pro" : "Base"}</dd>
              </div>
              <div>
                <dt>
                  <CircleAlert size={14} /> {t("Fecha de alta")}
                </dt>
                <dd>{dateLong(user.createdAt, locale)}</dd>
              </div>
            </dl>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="panel-kicker">{t("Seguridad")}</p>
                <h2>{t("Verificación en dos pasos")}</h2>
              </div>
              <ShieldCheck size={19} className="panel-icon" />
            </div>
            <p className="small muted">
              {t(
                "Además de la contraseña, te enviamos un código de 6 dígitos por correo con Resend. Sin clave de Resend, el código se muestra en la pantalla de acceso en modo demo.",
              )}
            </p>
            <form action={toggleTwoFactorAction} className="twofa-row">
              <span className={`badge ${user.twoFactorEnabled ? "badge-verified" : "badge-soft"}`}>
                {user.twoFactorEnabled ? t("Activa") : t("Inactiva")}
              </span>
              <input type="hidden" name="enabled" value={user.twoFactorEnabled ? "0" : "1"} />
              <button
                type="submit"
                className={`btn btn-sm ${user.twoFactorEnabled ? "btn-outline" : "btn-primary"}`}
              >
                {user.twoFactorEnabled ? t("Desactivar") : t("Activar")}
              </button>
            </form>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="panel-kicker">{t("Interfaz")}</p>
                <h2>{t("Tema")}</h2>
              </div>
              <Palette size={19} className="panel-icon" />
            </div>
            <p className="small muted">
              {t("El modo oscuro se guarda en este navegador. El modo claro es el de por defecto.")}
            </p>
            <div className="theme-row">
              <ThemeToggle />
              <span className="small">{t("Cambiar entre claro y oscuro")}</span>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="panel-kicker">{t("Seguridad")}</p>
                <h2>{t("Contraseña")}</h2>
              </div>
              <KeyRound size={19} className="panel-icon" />
            </div>
            <form action={changePasswordAction} className="form-grid">
              <label className="field">
                <span>{t("Contraseña actual")}</span>
                <input type="password" name="currentPassword" autoComplete="current-password" required />
              </label>
              <label className="field">
                <span>{t("Nueva contraseña")}</span>
                <input
                  type="password"
                  name="newPassword"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  placeholder={t("Mínimo 8 caracteres")}
                />
              </label>
              <button type="submit" className="btn btn-outline">
                {t("Cambiar contraseña")}
              </button>
            </form>
          </section>
        </aside>
      </div>

      <section className="panel danger-zone">
        <div>
          <p className="panel-kicker">{t("Sesión")}</p>
          <h2>{t("Salir de este dispositivo")}</h2>
          <p className="small muted">
            {t("Cierra la sesión en este navegador. Los datos y el historial se quedan en tu cuenta.")}
          </p>
        </div>
        <div className="danger-zone-actions">
          <Link href="/app/suscripcion" className="btn btn-ghost btn-sm">
            {t("Ver suscripción")}
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="btn btn-danger btn-sm">
              <LogOut size={14} /> {t("Cerrar sesión")}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
