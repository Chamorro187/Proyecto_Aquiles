export function euro(cents: number): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export function number(value: number, digits = 0): string {
  return new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function dateLong(iso: string): string {
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}

export function dateShort(iso: string): string {
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
  }).format(new Date(iso));
}

export function dateTime(iso: string): string {
  return new Intl.DateTimeFormat("es-ES", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function timeOnly(iso: string): string {
  return new Intl.DateTimeFormat("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function modalityLabel(modality: "standing" | "approach"): string {
  return modality === "standing" ? "Salto parado" : "Con carrerilla";
}

export function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    pending: "Pendiente",
    paid: "Pagada",
    completed: "Completada",
    cancelled: "Cancelada",
    refunded: "Reembolsada",
    published: "Publicada",
    hidden: "Oculta",
    player: "Jugador",
    trainer: "Entrenador",
    admin: "Admin",
  };
  return labels[status] ?? status;
}

export function percent(value: number): string {
  return `${Math.round(value)}%`;
}

export function monthsUntil(iso: string | null): number | null {
  if (!iso) return null;
  const diff = new Date(iso).getTime() - Date.now();
  if (diff <= 0) return null;
  return Math.ceil(diff / (30 * 86_400_000));
}

export function toLocalInput(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diff)) return "";
  if (diff < 60_000) return "ahora mismo";
  if (diff < 3_600_000) return `hace ${Math.floor(diff / 60_000)} min`;
  if (diff < 86_400_000) return `hace ${Math.floor(diff / 3_600_000)} h`;
  return dateShort(iso);
}

export function loginMethodLabel(method: string): string {
  const labels: Record<string, string> = {
    password: "Contraseña",
    demo: "Acceso demo",
    google: "Google",
    registro: "Registro",
  };
  return labels[method] ?? method;
}
