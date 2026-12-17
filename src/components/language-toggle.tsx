"use client";

import { Globe } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useI18n } from "./i18n-provider";
import { LOCALE_COOKIE, LOCALE_MAX_AGE, type Locale } from "@/lib/i18n-shared";

export function LanguageToggle({ className = "icon-btn lang-btn" }: { className?: string }) {
  const { locale, t } = useI18n();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function switchLocale() {
    const next: Locale = locale === "es" ? "en" : "es";
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${LOCALE_MAX_AGE}; samesite=lax`;
    document.documentElement.lang = next;
    startTransition(() => router.refresh());
  }

  return (
    <button
      type="button"
      className={className}
      onClick={switchLocale}
      disabled={pending}
      aria-label={locale === "es" ? t("Cambiar a inglés") : t("Cambiar a español")}
      title={locale === "es" ? t("English version") : t("Versión en español")}
    >
      <Globe size={15} strokeWidth={1.8} />
      <span>{locale === "es" ? "EN" : "ES"}</span>
    </button>
  );
}
