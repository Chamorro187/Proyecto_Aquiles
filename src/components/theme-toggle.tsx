"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useI18n } from "./i18n-provider";

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const current = document.documentElement.dataset.theme;
    setTheme(current === "dark" ? "dark" : "light");
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("aq-theme", next);
    } catch {
      // Sin almacenamiento local, el tema dura lo que dure la pestaña.
    }
  }

  return (
    <button
      type="button"
      className={compact ? "icon-btn" : "icon-btn theme-toggle"}
      onClick={toggle}
      aria-label={theme === "dark" ? t("Activar modo claro") : t("Activar modo oscuro")}
      title={theme === "dark" ? t("Modo claro") : t("Modo oscuro")}
    >
      {theme === "dark" ? <Sun size={18} strokeWidth={1.8} /> : <Moon size={18} strokeWidth={1.8} />}
    </button>
  );
}
