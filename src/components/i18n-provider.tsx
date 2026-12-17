"use client";

import { createContext, useContext, useMemo } from "react";
import {
  interpolate,
  translate,
  type Locale,
  type Translate,
  type TranslateVars,
} from "@/lib/i18n-shared";

type I18nValue = { locale: Locale; t: Translate };

const I18nContext = createContext<I18nValue>({
  locale: "es",
  t: (es: string, vars?: TranslateVars) => interpolate(es, vars),
});

export function I18nProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const value = useMemo<I18nValue>(
    () => ({
      locale,
      t: (es: string, vars?: TranslateVars) => translate(locale, es, vars),
    }),
    [locale],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  return useContext(I18nContext);
}
