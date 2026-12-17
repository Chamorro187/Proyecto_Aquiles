import "server-only";
import { cookies } from "next/headers";
import {
  LOCALE_COOKIE,
  normalizeLocale,
  translate,
  type Locale,
  type Translate,
  type TranslateVars,
} from "./i18n-shared";

export type { Locale, Translate } from "./i18n-shared";

export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  return normalizeLocale(store.get(LOCALE_COOKIE)?.value);
}

export async function getT(): Promise<{ locale: Locale; t: Translate }> {
  const locale = await getLocale();
  const t: Translate = (es: string, vars?: TranslateVars) => translate(locale, es, vars);
  return { locale, t };
}
