"use client";

import { useI18n } from "./i18n-provider";
import {
  DEFAULT_TRAINER_PRICE_CENTS,
  MAX_TRAINER_PRICE_CENTS,
  MIN_TRAINER_PRICE_CENTS,
  TRAINER_LANGUAGES,
  TRAINER_LEVELS,
  TRAINER_SPECIALTIES,
} from "@/lib/trainer-options";

/**
 * Campos profesionales del alta de entrenador. Se usan en el registro y cuando
 * un jugador solicita pasar a entrenador desde su panel.
 */
export function TrainerProfileFields() {
  const { t } = useI18n();
  return (
    <>
      <div className="form-two">
        <label className="field">
          <span>{t("Federación o entidad certificadora")}</span>
          <input
            type="text"
            name="federation"
            required
            minLength={2}
            maxLength={160}
            placeholder={t("Federación Andaluza de Atletismo")}
          />
        </label>
        <label className="field">
          <span>{t("Número de título")}</span>
          <input
            type="text"
            name="certificationId"
            required
            minLength={3}
            maxLength={60}
            placeholder="FA-AT-2091"
          />
        </label>
      </div>

      <div className="form-two">
        <label className="field">
          <span>{t("Precio por sesión (€)")}</span>
          <input
            type="number"
            name="price"
            required
            min={MIN_TRAINER_PRICE_CENTS / 100}
            max={MAX_TRAINER_PRICE_CENTS / 100}
            step={1}
            inputMode="decimal"
            defaultValue={DEFAULT_TRAINER_PRICE_CENTS / 100}
          />
        </label>
        <label className="field">
          <span>{t("Nivel de atletas")}</span>
          <select name="level" defaultValue="Todos">
            {TRAINER_LEVELS.map((level) => (
              <option key={level} value={level}>
                {t(level)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="field">
        <span>{t("Especialidades")}</span>
        <div className="choice-grid" role="group" aria-label={t("Especialidades")}>
          {TRAINER_SPECIALTIES.map((item) => (
            <label className="choice-chip" key={item}>
              <input
                type="checkbox"
                name="specialties"
                value={item}
                defaultChecked={item === "Salto vertical"}
              />
              <span>{t(item)}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="field">
        <span>{t("Idiomas")}</span>
        <div className="choice-grid" role="group" aria-label={t("Idiomas")}>
          {TRAINER_LANGUAGES.map((item) => (
            <label className="choice-chip" key={item}>
              <input
                type="checkbox"
                name="languages"
                value={item}
                defaultChecked={item === "Español"}
              />
              <span>{t(item)}</span>
            </label>
          ))}
        </div>
      </div>

      <label className="field">
        <span>{t("Presentación (opcional)")}</span>
        <textarea
          name="bio"
          rows={3}
          maxLength={1200}
          placeholder={t("Experiencia, disciplinas y cómo trabajas con tus atletas.")}
        />
      </label>
    </>
  );
}
