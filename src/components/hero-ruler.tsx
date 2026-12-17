"use client";

import { useState } from "react";
import { jumpPercentile } from "@/lib/measurement";
import { useI18n } from "./i18n-provider";

export function HeroRuler() {
  const { t } = useI18n();
  const [value, setValue] = useState(52.5);
  const percentile = jumpPercentile(value, "approach");
  const verdict =
    value >= 60
      ? t("Nivel competitivo. Toca ordenar la carrera y sostener el bloqueo.")
      : value >= 48
        ? t("Buen salto. El siguiente centímetro está en la técnica, no en más carga.")
        : value >= 38
          ? t("Base sólida. Prioriza aterrizaje y despegue antes de sumar volumen.")
          : t("Empieza por medir bien y construir tobillo. Sin prisa.");

  return (
    <div className="hero-ruler" aria-label={t("Demostración interactiva de la regla digital")}>
      <div className="ruler-head">
        <span>{t("Regla digital")}</span>
        <span className="ruler-mode">{t("carrera · cm")}</span>
      </div>

      <div className="ruler-stage">
        <div className="ruler-ticks" aria-hidden="true">
          {Array.from({ length: 81 }, (_, index) => (
            <span
              key={index}
              className={index % 10 === 0 ? "tick major" : index % 5 === 0 ? "tick mid" : "tick"}
              style={{ bottom: `${(index / 80) * 100}%` }}
            />
          ))}
        </div>
        <div className="ruler-labels" aria-hidden="true">
          {[0, 20, 40, 60, 80].map((mark) => (
            <span key={mark} style={{ bottom: `${(mark / 80) * 100}%` }}>
              {mark}
            </span>
          ))}
        </div>

        <svg className="ruler-arc" viewBox="0 0 300 420" preserveAspectRatio="none" aria-hidden="true">
          <path d="M18 360 C 78 330, 110 120, 176 116 C 232 113, 254 300, 286 366" />
          <path className="arc-dash" d="M18 360 C 78 330, 110 120, 176 116 C 232 113, 254 300, 286 366" />
        </svg>

        <span className="ruler-ghost" aria-hidden="true">
          {Math.round(value)}
        </span>

        <div className="ruler-marker" style={{ bottom: `${(value / 80) * 100}%` }}>
          <span className="ruler-marker-label">{value.toFixed(1)} cm</span>
          <span className="ruler-marker-line" />
        </div>
        <div className="ruler-floor" aria-hidden="true">
          <span>0</span>
        </div>
      </div>

      <label className="ruler-control">
        <span>{t("Mueve la marca y mira dónde caes")}</span>
        <input
          type="range"
          min={20}
          max={75}
          step={0.5}
          value={value}
          onChange={(event) => setValue(Number(event.target.value))}
          aria-label={t("Altura de salto en centímetros")}
        />
        <span className="ruler-control-range" aria-hidden="true">
          <span>20</span>
          <span>75 cm</span>
        </span>
      </label>

      <div className="ruler-readout">
        <div className="ruler-percentile">
          <b>{percentile}</b>
          <span>{t("percentil")}</span>
        </div>
        <p>{verdict}</p>
      </div>
    </div>
  );
}
