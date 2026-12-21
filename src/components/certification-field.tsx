"use client";

import { useRef, useState } from "react";
import { FileCheck2, FileText, Upload, X } from "lucide-react";
import { useI18n } from "./i18n-provider";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXT = [".pdf", ".jpg", ".jpeg", ".png"];

/**
 * Campo de subida del título de entrenador. Se muestra al principio del alta y es obligatorio.
 * El archivo real viaja en el FormData del formulario (name="certification").
 */
export function CertificationField() {
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");

  function inspect(next: File | null) {
    if (!next) {
      setFile(null);
      setError("");
      return;
    }
    const lower = next.name.toLowerCase();
    if (!ALLOWED_EXT.some((ext) => lower.endsWith(ext))) {
      if (inputRef.current) inputRef.current.value = "";
      setFile(null);
      setError(t("El título debe ser PDF, JPG o PNG"));
      return;
    }
    if (next.size > MAX_BYTES) {
      if (inputRef.current) inputRef.current.value = "";
      setFile(null);
      setError(t("El título no puede superar 10 MB"));
      return;
    }
    setError("");
    setFile(next);
  }

  function clear() {
    if (inputRef.current) inputRef.current.value = "";
    setFile(null);
    setError("");
  }

  return (
    <div className={`cert-upload${file ? " has-file" : ""}${error ? " has-error" : ""}`}>
      <div className="cert-upload-head">
        <span className="cert-upload-icon" aria-hidden="true">
          <FileCheck2 size={20} />
        </span>
        <div>
          <strong>
            {t("Título de entrenador")} <em>{t("Obligatorio")}</em>
          </strong>
          <p>
            {t(
              "Sube tu título o certificación federativa. Un administrador lo revisa antes de activar tu perfil y sin este archivo no se crea la cuenta de entrenador.",
            )}
          </p>
        </div>
      </div>

      <label className="cert-upload-drop">
        <input
          ref={inputRef}
          type="file"
          name="certification"
          required
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          onChange={(event) => inspect(event.target.files?.[0] ?? null)}
        />
        {file ? (
          <>
            <FileText size={18} aria-hidden="true" />
            <span>
              <b>{file.name}</b>
              <small>{Math.max(1, Math.round(file.size / 1024))} KB</small>
            </span>
          </>
        ) : (
          <>
            <Upload size={18} aria-hidden="true" />
            <span>
              <b>{t("Elegir archivo")}</b>
              <small>{t("PDF, JPG o PNG · máximo 10 MB")}</small>
            </span>
          </>
        )}
      </label>

      {file && (
        <button type="button" className="cert-upload-clear" onClick={clear}>
          <X size={13} /> {t("Quitar archivo")}
        </button>
      )}
      {error && (
        <p className="cert-upload-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
