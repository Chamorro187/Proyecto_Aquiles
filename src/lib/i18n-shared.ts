import { EN } from "./i18n-messages";

export type Locale = "es" | "en";

export const LOCALE_COOKIE = "aq_lang";
export const LOCALE_MAX_AGE = 60 * 60 * 24 * 365;

export type TranslateVars = Record<string, string | number>;
export type Translate = (es: string, vars?: TranslateVars) => string;

export function normalizeLocale(value: string | null | undefined): Locale {
  return value === "en" ? "en" : "es";
}

export function intlLocale(locale: Locale): string {
  return locale === "en" ? "en-GB" : "es-ES";
}

export function interpolate(template: string, vars?: TranslateVars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match,
  );
}

export function translate(locale: Locale, es: string, vars?: TranslateVars): string {
  if (locale === "es") return interpolate(es, vars);
  const hit = EN[es];
  return interpolate(hit ?? es, vars);
}
