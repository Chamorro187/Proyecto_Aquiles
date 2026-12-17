import { intlLocale, translate, type Locale } from "./i18n-shared";

export function euro(cents: number, locale: Locale = "es"): string {
  return new Intl.NumberFormat(intlLocale(locale), {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export function number(value: number, digits = 0, locale: Locale = "es"): string {
  return new Intl.NumberFormat(intlLocale(locale), {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function dateLong(iso: string, locale: Locale = "es"): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}

export function dateShort(iso: string, locale: Locale = "es"): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: "2-digit",
    month: "short",
  }).format(new Date(iso));
}

export function dateTime(iso: string, locale: Locale = "es"): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function timeOnly(iso: string, locale: Locale = "es"): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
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

export function modalityLabel(modality: "standing" | "approach", locale: Locale = "es"): string {
  return translate(locale, modality === "standing" ? "Salto parado" : "Con carrerilla");
}

export function statusLabel(status: string, locale: Locale = "es"): string {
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
  const es = labels[status] ?? status;
  return translate(locale, es);
}

export function roleLabel(role: string, locale: Locale = "es"): string {
  if (role === "admin") return "Admin";
  return statusLabel(role, locale);
}

export function levelLabel(level: string, locale: Locale = "es"): string {
  return translate(locale, level);
}

export function categoryLabel(category: string, locale: Locale = "es"): string {
  return translate(locale, category);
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

export function timeAgo(iso: string, locale: Locale = "es"): string {
  const diff = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diff)) return "";
  if (diff < 60_000) return translate(locale, "ahora mismo");
  if (diff < 3_600_000) return translate(locale, "hace {n} min", { n: Math.floor(diff / 60_000) });
  if (diff < 86_400_000) return translate(locale, "hace {n} h", { n: Math.floor(diff / 3_600_000) });
  return dateShort(iso, locale);
}

export function loginMethodLabel(method: string, locale: Locale = "es"): string {
  const labels: Record<string, string> = {
    password: "Contraseña",
    demo: "Acceso demo",
    google: "Google",
    registro: "Registro",
  };
  return translate(locale, labels[method] ?? method);
}
