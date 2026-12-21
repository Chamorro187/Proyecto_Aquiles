"use client";

import { Check, Moon, Palette, Sun } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useI18n } from "./i18n-provider";

type Theme = "light" | "dark" | "colorido";

const THEME_ORDER: Theme[] = ["light", "dark", "colorido"];

const THEME_LABEL: Record<Theme, string> = {
  light: "Modo claro",
  dark: "Modo oscuro",
  colorido: "Colorido",
};

const THEME_SHORT_LABEL: Record<Theme, string> = {
  light: "Claro",
  dark: "Oscuro",
  colorido: "Colorido",
};

function isTheme(value: string | null | undefined): value is Theme {
  return value === "light" || value === "dark" || value === "colorido";
}

function ThemeIcon({ theme, size = 18 }: { theme: Theme; size?: number }) {
  if (theme === "colorido") return <Palette size={size} strokeWidth={1.8} />;
  if (theme === "dark") return <Moon size={size} strokeWidth={1.8} />;
  return <Sun size={size} strokeWidth={1.8} />;
}

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const [theme, setTheme] = useState<Theme>("light");
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    const current = document.documentElement.dataset.theme;
    if (isTheme(current)) setTheme(current);
  }, []);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function applyTheme(next: Theme) {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("aq-theme", next);
    } catch {
      // Sin almacenamiento local, el tema dura lo que dure la pestaña.
    }
  }

  if (!compact) {
    return (
      <div className="theme-picker theme-picker-inline">
        <div className="theme-options" role="group" aria-label={t("Elige un tema")}>
          {THEME_ORDER.map((id) => {
            const active = theme === id;
            return (
              <button
                key={id}
                type="button"
                className={`theme-option${active ? " is-active" : ""}`}
                onClick={() => applyTheme(id)}
                aria-pressed={active}
                title={t(THEME_LABEL[id])}
              >
                <span className={`theme-swatch theme-swatch-${id}`} aria-hidden="true" />
                <span>{t(THEME_SHORT_LABEL[id])}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const currentLabel = t(THEME_LABEL[theme]);

  return (
    <div className="theme-picker" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="icon-btn theme-trigger"
        data-current={theme}
        onClick={() => setOpen((value) => !value)}
        aria-label={t("Cambiar tema: {theme}", { theme: currentLabel })}
        title={`${t("Cambiar tema")} · ${currentLabel}`}
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
      >
        <ThemeIcon theme={theme} />
      </button>
      {open && (
        <div className="theme-menu" id={menuId} role="group" aria-label={t("Elige un tema")}>
          <p className="theme-menu-title">{t("Elige un tema")}</p>
          {THEME_ORDER.map((id) => {
            const active = theme === id;
            return (
              <button
                key={id}
                type="button"
                className={`theme-menu-item${active ? " is-active" : ""}`}
                onClick={() => {
                  applyTheme(id);
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                aria-pressed={active}
              >
                <span className={`theme-swatch theme-swatch-${id}`} aria-hidden="true" />
                <span>{t(THEME_LABEL[id])}</span>
                {active && <Check className="theme-menu-check" size={15} strokeWidth={2.6} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
