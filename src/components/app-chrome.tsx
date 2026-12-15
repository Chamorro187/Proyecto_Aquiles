"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BadgeCheck,
  BookOpen,
  CalendarCheck,
  CreditCard,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  ReceiptText,
  Ruler,
  Settings,
  ShieldCheck,
  Target,
  TrendingUp,
  UserCog,
  Users,
  X,
} from "lucide-react";
import type { Profile } from "@/lib/types";
import { Wordmark } from "./wordmark";
import { ThemeToggle } from "./theme-toggle";
import { logoutAction } from "@/app/actions/auth";
import { initials } from "@/lib/format";

type NavItem = { href: string; label: string; icon: React.ElementType; exact?: boolean };

const mainNav: NavItem[] = [
  { href: "/app", label: "Principal", icon: LayoutDashboard, exact: true },
  { href: "/app/medir", label: "Medir salto", icon: Ruler },
  { href: "/app/historial", label: "Historial", icon: History },
  { href: "/app/progreso", label: "Progreso", icon: TrendingUp },
];

const trainingNav: NavItem[] = [
  { href: "/app/aprendizaje", label: "Biblioteca", icon: BookOpen },
  { href: "/app/planes", label: "Planes", icon: Target },
  { href: "/app/entrenadores", label: "Entrenadores", icon: Users },
  { href: "/app/reservas", label: "Reservas", icon: CalendarCheck },
];

const accountNav: NavItem[] = [
  { href: "/app/suscripcion", label: "Suscripción", icon: CreditCard },
  { href: "/app/ajustes", label: "Ajustes", icon: Settings },
];

const adminNav: NavItem[] = [
  { href: "/app/admin", label: "Resumen", icon: ShieldCheck, exact: true },
  { href: "/app/admin/usuarios", label: "Usuarios", icon: UserCog },
  { href: "/app/admin/entrenadores", label: "Entrenadores", icon: BadgeCheck },
  { href: "/app/admin/pedidos", label: "Pedidos", icon: ReceiptText },
  { href: "/app/admin/resenas", label: "Reseñas", icon: MessageSquare },
];

const labels: [string, string][] = [
  ["/app/medir", "Medir salto"],
  ["/app/historial", "Historial"],
  ["/app/progreso", "Progreso"],
  ["/app/sesiones", "Sesión"],
  ["/app/aprendizaje", "Biblioteca"],
  ["/app/planes", "Planes"],
  ["/app/entrenadores", "Entrenadores"],
  ["/app/reservas", "Reservas"],
  ["/app/entrenador", "Panel entrenador"],
  ["/app/suscripcion", "Suscripción"],
  ["/app/ajustes", "Ajustes"],
  ["/app/admin/usuarios", "Usuarios"],
  ["/app/admin/entrenadores", "Entrenadores"],
  ["/app/admin/pedidos", "Pedidos"],
  ["/app/admin/resenas", "Reseñas"],
  ["/app/admin", "Administración"],
];

function pageTitle(pathname: string): string {
  for (const [prefix, label] of labels) {
    if (pathname.startsWith(prefix)) return label;
  }
  return "Panel";
}

function isActive(pathname: string, item: NavItem): boolean {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function AppChrome({
  user,
  pro,
  children,
}: {
  user: Profile;
  pro: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isAdmin = user.role === "admin";
  const isTrainer = user.role === "trainer";

  function renderNav(items: NavItem[]) {
    return items.map((item) => {
      const Icon = item.icon;
      const active = isActive(pathname, item);
      return (
        <Link key={item.href} href={item.href} className={`side-link${active ? " active" : ""}`}>
          <Icon size={17} strokeWidth={1.8} />
          <span>{item.label}</span>
          {active && <span className="side-active-mark" aria-hidden="true" />}
        </Link>
      );
    });
  }

  return (
    <div className="app-shell">
      <aside className={`app-sidebar${open ? " is-open" : ""}`} aria-label="Navegación del panel">
        <div className="side-top">
          <Wordmark href="/app" />
          <button type="button" className="side-close" onClick={() => setOpen(false)} aria-label="Cerrar menú">
            <X size={18} />
          </button>
        </div>
        <nav className="side-nav">
          <div className="side-group">
            <span className="side-label">Tu salto</span>
            {renderNav(mainNav)}
          </div>
          <div className="side-group">
            <span className="side-label">Entrenar</span>
            {renderNav(trainingNav)}
          </div>
          {isTrainer && (
            <div className="side-group">
              <span className="side-label">Profesional</span>
              {renderNav([{ href: "/app/entrenador", label: "Panel entrenador", icon: CalendarCheck }])}
            </div>
          )}
          <div className="side-group">
            <span className="side-label">Cuenta</span>
            {renderNav(accountNav)}
          </div>
          {isAdmin && (
            <div className="side-group side-group-admin">
              <span className="side-label">Administración</span>
              {renderNav(adminNav)}
            </div>
          )}
        </nav>
        <div className="side-user">
          <span className="avatar avatar-sm side-avatar">{initials(user.fullName)}</span>
          <div className="side-user-copy">
            <strong>{user.fullName}</strong>
            <span>
              {user.role === "admin" ? "Administrador" : user.role === "trainer" ? "Entrenador" : "Jugador"}
              {pro && <b className="side-pro">PRO</b>}
            </span>
          </div>
          <form action={logoutAction}>
            <button type="submit" className="side-logout" aria-label="Cerrar sesión" title="Cerrar sesión">
              <LogOut size={16} />
            </button>
          </form>
        </div>
      </aside>

      {open && <button type="button" className="side-overlay" onClick={() => setOpen(false)} aria-label="Cerrar menú" />}

      <div className="app-main">
        <header className="app-topbar">
          <button type="button" className="topbar-menu" onClick={() => setOpen(true)} aria-label="Abrir menú">
            <Menu size={19} />
          </button>
          <span className="topbar-title">{pageTitle(pathname)}</span>
          <div className="topbar-right">
            {!process.env.NEXT_PUBLIC_SUPABASE_URL && <span className="badge badge-pending">Demo</span>}
            {pro && <span className="pro-dot">PRO</span>}
            <ThemeToggle compact />
            <Link href="/" className="topbar-exit">
              Ver web
            </Link>
          </div>
        </header>
        <div className="app-content">{children}</div>
      </div>
    </div>
  );
}
