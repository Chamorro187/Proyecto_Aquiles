// Opciones del alta de entrenador. Se comparten entre el formulario y la validación del servidor.

export const TRAINER_SPECIALTIES = [
  "Salto vertical",
  "Potencia",
  "Fuerza aplicada",
  "Pliometría",
  "Velocidad",
  "Prevención de lesiones",
  "Salto con carrerilla",
  "Retorno a la competición",
] as const;

export const TRAINER_LANGUAGES = [
  "Español",
  "Inglés",
  "Catalán",
  "Valenciano",
  "Portugués",
  "Francés",
] as const;

export const TRAINER_LEVELS = ["Principiante", "Intermedio", "Avanzado", "Todos"] as const;

export const DEFAULT_TRAINER_PRICE_CENTS = 4500;
export const MIN_TRAINER_PRICE_CENTS = 1500;
export const MAX_TRAINER_PRICE_CENTS = 30_000;

export const DEFAULT_TRAINER_BIO =
  "Entrenador con titulación en revisión. Completa tu presentación y disponibilidad desde el panel.";

export function cleanTrainerSpecialties(values: unknown[]): string[] {
  const allowed = new Set<string>(TRAINER_SPECIALTIES);
  const picked = values.map((value) => String(value).trim()).filter((value) => allowed.has(value));
  return picked.length ? [...new Set(picked)].slice(0, 8) : ["Salto vertical"];
}

export function cleanTrainerLanguages(values: unknown[]): string[] {
  const allowed = new Set<string>(TRAINER_LANGUAGES);
  const picked = values.map((value) => String(value).trim()).filter((value) => allowed.has(value));
  return picked.length ? [...new Set(picked)].slice(0, 8) : ["Español"];
}

export function cleanTrainerPriceCents(raw: unknown): number {
  const value = Number(String(raw ?? "").replace(",", "."));
  if (!Number.isFinite(value)) return DEFAULT_TRAINER_PRICE_CENTS;
  const cents = Math.round(value * 100);
  return Math.max(MIN_TRAINER_PRICE_CENTS, Math.min(MAX_TRAINER_PRICE_CENTS, cents));
}

export function cleanTrainerLevel(raw: unknown): (typeof TRAINER_LEVELS)[number] {
  const value = String(raw ?? "");
  return (TRAINER_LEVELS as readonly string[]).includes(value)
    ? (value as (typeof TRAINER_LEVELS)[number])
    : "Todos";
}
