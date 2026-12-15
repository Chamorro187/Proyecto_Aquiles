import {
  Ban,
  Check,
  CircleCheck,
  Search,
  ShieldCheck,
  UserCog,
  UserRound,
  Wifi,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { listAllUsers } from "@/lib/data";
import { adminSetRoleAction, adminSuspendUserAction } from "@/app/actions/admin";
import { dateLong, initials, loginMethodLabel, statusLabel, timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Usuarios · Administración",
};

const roleBadge: Record<string, string> = {
  admin: "badge badge-accent",
  trainer: "badge badge-verified",
  player: "badge badge-soft",
};

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; q?: string }>;
}) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const users = await listAllUsers();
  const onlineSince = Date.now() - 5 * 60_000;
  const onlineCount = users.filter(
    (user) => user.lastSeenAt && new Date(user.lastSeenAt).getTime() >= onlineSince,
  ).length;
  const query = (params.q ?? "").toLowerCase().trim();
  const visible = query
    ? users.filter((user) =>
        `${user.fullName} ${user.email} ${user.role}`.toLowerCase().includes(query),
      )
    : users;

  const okMessages: Record<string, string> = {
    rol: "Rol actualizado. El usuario verá los cambios en su próximo acceso.",
    estado: "Estado de la cuenta actualizado.",
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Administración · usuarios</p>
          <h1>Quién puede qué.</h1>
          <p className="page-sub">
            Todas las cuentas registradas, su último acceso y su rol. Cambia entre jugador,
            entrenador y administrador; suspender bloquea el acceso sin borrar el historial. Las
            cuentas admin solo se ven aquí.
          </p>
        </div>
      </header>

      {params.ok && <div className="form-ok">{okMessages[params.ok] ?? "Cambios guardados."}</div>}
      {params.error && <div className="form-error">{params.error}</div>}

      <section className="admin-toolbar">
        <form method="get" className="admin-search">
          <Search size={16} />
          <input
            type="search"
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Buscar por nombre, correo o rol"
            aria-label="Buscar usuario"
          />
        </form>
        <div className="admin-toolbar-stats">
          <span>
            <UserRound size={14} /> {users.filter((user) => user.role === "player").length} jugadores
          </span>
          <span>
            <ShieldCheck size={14} /> {users.filter((user) => user.role === "trainer").length} entrenadores
          </span>
          <span>
            <UserCog size={14} /> {users.filter((user) => user.role === "admin").length} admins
          </span>
          <span>
            <Wifi size={14} /> {onlineCount} en línea
          </span>
        </div>
      </section>

      <section className="panel">
        <div className="history-table-wrap">
          <table className="data-table admin-table">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Último acceso</th>
                <th>Pro</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((user) => {
                const proActive = Boolean(user.proUntil && new Date(user.proUntil).getTime() > Date.now());
                const isSelf = user.id === admin.id;
                const isOnline = Boolean(
                  user.lastSeenAt && new Date(user.lastSeenAt).getTime() >= onlineSince,
                );
                const logins = user.loginCount ?? 0;
                return (
                  <tr key={user.id} className={user.suspended ? "row-suspended" : ""}>
                    <td>
                      <div className="admin-user-cell">
                        <span className="avatar avatar-sm">{initials(user.fullName)}</span>
                        <div>
                          <strong>{user.fullName}</strong>
                          <span>{user.email}</span>
                          <span>Alta {dateLong(user.createdAt)}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={roleBadge[user.role] ?? "badge"}>{statusLabel(user.role)}</span>
                    </td>
                    <td>
                      {user.suspended ? (
                        <span className="badge badge-danger">
                          <Ban size={11} /> Suspendida
                        </span>
                      ) : (
                        <span className="badge badge-verified">
                          <CircleCheck size={11} /> Activa
                        </span>
                      )}
                    </td>
                    <td>
                      <div className="access-cell">
                        <span className={isOnline ? "access-online" : "access-offline"}>
                          <span className="online-dot" />
                          {isOnline
                            ? "En línea"
                            : user.lastLoginAt
                              ? timeAgo(user.lastLoginAt)
                              : "Sin accesos"}
                        </span>
                        <span className="tiny muted">
                          {logins} {logins === 1 ? "entrada" : "entradas"}
                          {user.lastAuthMethod ? ` · ${loginMethodLabel(user.lastAuthMethod)}` : ""}
                        </span>
                      </div>
                    </td>
                    <td>{proActive ? <span className="pro-dot">PRO</span> : <span className="tiny muted">—</span>}</td>
                    <td>
                      <div className="admin-actions-cell">
                        <form action={adminSetRoleAction} className="inline-form">
                          <input type="hidden" name="userId" value={user.id} />
                          <select name="role" defaultValue={user.role} aria-label={`Rol de ${user.fullName}`}>
                            <option value="player">Jugador</option>
                            <option value="trainer">Entrenador</option>
                            <option value="admin">Admin</option>
                          </select>
                          <button type="submit" className="btn btn-outline btn-xs" title="Guardar rol">
                            <Check size={12} /> Guardar
                          </button>
                        </form>

                        {!isSelf && (
                          <form action={adminSuspendUserAction}>
                            <input type="hidden" name="userId" value={user.id} />
                            <input type="hidden" name="suspended" value={user.suspended ? "0" : "1"} />
                            <button
                              type="submit"
                              className={`btn btn-xs ${user.suspended ? "btn-outline" : "btn-danger"}`}
                            >
                              {user.suspended ? "Reactivar" : "Suspender"}
                            </button>
                          </form>
                        )}
                        {isSelf && <span className="tiny muted">Tu cuenta</span>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {visible.length === 0 && <p className="small muted admin-empty">Sin usuarios con ese criterio.</p>}
      </section>

      <div className="admin-demo-note">
        <ShieldCheck size={18} />
        <div>
          <strong>Reglas de rol</strong>
          <p>
            Un administrador puede convertir a cualquier persona en administrador y cambiar roles,
            pero no puede quitarse su propio rol ni suspenderse. Nadie puede registrarse como
            admin: el registro siempre crea jugadores. Un entrenador necesita además un perfil en el
            marketplace para recibir reservas.
          </p>
        </div>
      </div>
    </div>
  );
}
