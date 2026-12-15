"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Camera,
  Check,
  Film,
  Flag,
  RotateCcw,
  Ruler,
  SkipBack,
  SkipForward,
  Upload,
  Wand2,
} from "lucide-react";
import { createJumpAction } from "@/app/actions/jumps";
import { heightFromFlightTime, round1 } from "@/lib/measurement";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { JumpModality } from "@/lib/types";

type Mode = "video" | "manual";
type UploadState = "idle" | "uploading" | "done" | "error";

export function MeasureStudio({ defaultModality = "standing" }: { defaultModality?: JumpModality }) {
  const [mode, setMode] = useState<Mode>("video");
  const [modality, setModality] = useState<JumpModality>(defaultModality);
  const [file, setFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0);
  const [takeoff, setTakeoff] = useState<number | null>(null);
  const [landing, setLanding] = useState<number | null>(null);
  const [fps, setFps] = useState(60);
  const [manualHeight, setManualHeight] = useState("");
  const [notes, setNotes] = useState("");
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [uploadMessage, setUploadMessage] = useState("");
  const [videoPath, setVideoPath] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);

  const flightMs = useMemo(() => {
    if (takeoff === null || landing === null) return null;
    const value = (landing - takeoff) * 1000;
    return value > 0 ? Math.round(value) : null;
  }, [takeoff, landing]);

  const measuredHeight = flightMs ? round1(heightFromFlightTime(flightMs)) : null;
  const finalHeight = mode === "video" ? measuredHeight : Number(manualHeight);
  const validVideo = mode === "video" && flightMs !== null && measuredHeight !== null && measuredHeight >= 5 && measuredHeight <= 150;
  const validManual =
    mode === "manual" &&
    typeof finalHeight === "number" &&
    Number.isFinite(finalHeight) &&
    finalHeight >= 5 &&
    finalHeight <= 150;
  const canSubmit = (validVideo || validManual) && uploadState !== "uploading";
  const rulerHeight = (mode === "video" ? measuredHeight : Number(manualHeight)) || 0;

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);

  async function onFile(selected: File | null) {
    if (!selected) return;
    if (!selected.type.startsWith("video/")) {
      setUploadMessage("El archivo tiene que ser un vídeo.");
      setUploadState("error");
      return;
    }
    if (selected.size > 80 * 1024 * 1024) {
      setUploadMessage("El vídeo supera los 80 MB. Recórtalo o baja la resolución.");
      setUploadState("error");
      return;
    }
    setFile(selected);
    setTakeoff(null);
    setLanding(null);
    setCurrent(0);
    setDuration(0);
    setVideoPath("");
    const url = URL.createObjectURL(selected);
    setVideoUrl(url);

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      setUploadState("done");
      setUploadMessage("Modo demo: el vídeo no se sube. La medición y el análisis sí se guardan.");
      return;
    }

    setUploadState("uploading");
    setUploadMessage("Subiendo vídeo…");
    try {
      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Sesión no válida.");
      const extension = selected.name.split(".").pop()?.toLowerCase() || "mp4";
      const path = `${user.id}/${crypto.randomUUID()}.${extension}`;
      const { error } = await supabase.storage.from("jumps").upload(path, selected, {
        contentType: selected.type,
        upsert: false,
      });
      if (error) throw error;
      setVideoPath(path);
      setUploadState("done");
      setUploadMessage("Vídeo subido y asociado al intento.");
    } catch (cause) {
      setUploadState("error");
      setUploadMessage(
        cause instanceof Error
          ? `No se pudo subir el vídeo: ${cause.message}. La medición se puede guardar igualmente.`
          : "No se pudo subir el vídeo. La medición se puede guardar igualmente.",
      );
    }
  }

  function seek(value: number) {
    const next = Math.min(duration, Math.max(0, value));
    setCurrent(next);
    if (videoRef.current) videoRef.current.currentTime = next;
  }

  function markTakeoff() {
    setTakeoff(round3(current));
    if (landing !== null && current >= landing) setLanding(null);
  }

  function markLanding() {
    setLanding(round3(current));
    if (takeoff !== null && current <= takeoff) setTakeoff(null);
  }

  function step(direction: 1 | -1) {
    if (videoRef.current) videoRef.current.pause();
    seek(current + direction / fps);
  }

  function reset() {
    setFile(null);
    setVideoUrl(null);
    setTakeoff(null);
    setLanding(null);
    setCurrent(0);
    setDuration(0);
    setVideoPath("");
    setManualHeight("");
    setNotes("");
    setUploadState("idle");
    setUploadMessage("");
  }

  return (
    <div className="studio-wrap">
      <div className="studio">
        <div className="studio-tabs" role="tablist" aria-label="Método de medición">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "video"}
            className={mode === "video" ? "active" : ""}
            onClick={() => setMode("video")}
          >
            <Film size={16} /> Medir desde vídeo
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "manual"}
            className={mode === "manual" ? "active" : ""}
            onClick={() => setMode("manual")}
          >
            <Ruler size={16} /> Introducir altura
          </button>
        </div>

        <form action={createJumpAction} className="studio-form">
          <input type="hidden" name="modality" value={modality} />
          <input type="hidden" name="source" value={mode === "video" ? "video" : "manual"} />
          <input
            type="hidden"
            name="heightCm"
            value={mode === "video" ? measuredHeight ?? "" : manualHeight}
          />
          <input type="hidden" name="flightTimeMs" value={mode === "video" ? flightMs ?? "" : ""} />
          <input type="hidden" name="videoPath" value={videoPath} />
          <input type="hidden" name="notes" value={notes} />

          <div className="studio-modality">
            <span className="studio-label">Modalidad</span>
            <div className="segmented">
              <button
                type="button"
                className={modality === "standing" ? "active" : ""}
                onClick={() => setModality("standing")}
              >
                Salto parado
              </button>
              <button
                type="button"
                className={modality === "approach" ? "active" : ""}
                onClick={() => setModality("approach")}
              >
                Con carrerilla
              </button>
            </div>
          </div>

          {mode === "video" ? (
            <>
              <div className={`studio-video${videoUrl ? " has-video" : ""}`}>
                {videoUrl ? (
                  <>
                    <video
                      ref={videoRef}
                      src={videoUrl}
                      playsInline
                      onLoadedMetadata={(event) => {
                        setDuration(event.currentTarget.duration || 0);
                        setCurrent(0);
                      }}
                      onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
                    />
                    <div className="video-ruler" aria-hidden="true">
                      {Array.from({ length: 17 }, (_, index) => (
                        <span key={index} className={index % 4 === 0 ? "major" : ""} />
                      ))}
                      {rulerHeight > 0 && (
                        <b style={{ bottom: `${Math.min(100, (rulerHeight / 80) * 100)}%` }}>
                          {round1(rulerHeight)} cm
                        </b>
                      )}
                    </div>
                    <button type="button" className="video-change" onClick={reset}>
                      Cambiar vídeo
                    </button>
                  </>
                ) : (
                  <label className="dropzone">
                    <input
                      type="file"
                      accept="video/*"
                      capture="environment"
                      onChange={(event) => onFile(event.target.files?.[0] ?? null)}
                    />
                    <span className="dropzone-icon">
                      <Camera size={28} strokeWidth={1.4} />
                    </span>
                    <strong>Graba o sube el salto</strong>
                    <span>MP4, MOV o WebM · hasta 80 MB · cámara fija, 60 fps si puedes</span>
                    <span className="btn btn-outline btn-sm">
                      <Upload size={15} /> Elegir vídeo
                    </span>
                  </label>
                )}
              </div>

              {videoUrl && (
                <>
                  <div className="timeline">
                    <div className="timeline-track">
                      <input
                        type="range"
                        min={0}
                        max={duration || 0}
                        step={0.001}
                        value={Math.min(current, duration || 0)}
                        onChange={(event) => seek(Number(event.target.value))}
                        aria-label="Posición del vídeo"
                      />
                      {takeoff !== null && duration > 0 && (
                        <span className="timeline-mark mark-takeoff" style={{ left: `${(takeoff / duration) * 100}%` }} />
                      )}
                      {landing !== null && duration > 0 && (
                        <span className="timeline-mark mark-landing" style={{ left: `${(landing / duration) * 100}%` }} />
                      )}
                    </div>
                    <div className="timeline-meta">
                      <span>
                        {formatSeconds(current)} / {formatSeconds(duration)}
                      </span>
                      <div className="frame-controls">
                        <button type="button" onClick={() => step(-1)} aria-label="Fotograma anterior">
                          <SkipBack size={15} />
                        </button>
                        <label>
                          FPS
                          <select value={fps} onChange={(event) => setFps(Number(event.target.value))}>
                            <option value={30}>30</option>
                            <option value={60}>60</option>
                            <option value={120}>120</option>
                            <option value={240}>240</option>
                          </select>
                        </label>
                        <button type="button" onClick={() => step(1)} aria-label="Fotograma siguiente">
                          <SkipForward size={15} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="mark-row">
                    <button type="button" className={`mark-btn${takeoff !== null ? " done" : ""}`} onClick={markTakeoff}>
                      <span className="mark-dot mark-dot-a" />
                      {takeoff !== null ? `Despegue ${formatSeconds(takeoff)}` : "Marcar despegue"}
                    </button>
                    <button type="button" className={`mark-btn${landing !== null ? " done" : ""}`} onClick={markLanding}>
                      <span className="mark-dot mark-dot-b" />
                      {landing !== null ? `Aterrizaje ${formatSeconds(landing)}` : "Marcar aterrizaje"}
                    </button>
                  </div>
                  <p className="mark-hint">
                    Pausa el vídeo en el último contacto antes de despegar y en el primer contacto al
                    caer. Usa los botones de fotograma para afinar.
                  </p>

                  {uploadMessage && (
                    <div className={uploadState === "error" ? "form-error" : "upload-note"}>
                      {uploadState === "uploading" ? "Subiendo… " : null}
                      {uploadMessage}
                    </div>
                  )}
                </>
              )}
            </>
          ) : (
            <div className="manual-panel">
              <div className="manual-figure">
                <Ruler size={26} strokeWidth={1.4} />
                <span>Altura del salto</span>
                <div className="manual-input">
                  <input
                    type="number"
                    min={5}
                    max={150}
                    step={0.1}
                    inputMode="decimal"
                    value={manualHeight}
                    onChange={(event) => setManualHeight(event.target.value)}
                    placeholder="0.0"
                    aria-label="Altura del salto en centímetros"
                  />
                  <span>cm</span>
                </div>
                <p>
                  Úsalo solo si ya tienes la medida de una regla física o de otro sistema. Para el
                  análisis técnico necesitamos el vídeo.
                </p>
              </div>
            </div>
          )}

          <div className="studio-result">
            <div className="result-height">
              <span className="studio-label">Altura calculada</span>
              <div>
                <b>{measuredHeight || (manualHeight ? Number(manualHeight) : 0) ? round1(measuredHeight || Number(manualHeight)) : "—"}</b>
                <span>cm</span>
              </div>
              <small>
                {flightMs
                  ? `${flightMs} ms de vuelo · ${modality === "standing" ? "parado" : "carrerilla"}`
                  : mode === "manual"
                    ? "Entrada manual"
                    : "Marca despegue y aterrizaje"}
              </small>
            </div>
            <div className="result-check">
              {validVideo || validManual ? (
                <>
                  <Check size={16} /> Medida dentro de rango
                </>
              ) : (
                <>
                  <Wand2 size={16} /> Esperando una medición válida
                </>
              )}
            </div>
          </div>

          <label className="field studio-notes">
            <span>Notas del intento (opcional)</span>
            <textarea
              rows={2}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Superficie, calzado, sensaciones, dolor…"
              maxLength={600}
            />
          </label>

          <div className="studio-actions">
            <button type="button" className="btn btn-ghost" onClick={reset}>
              <RotateCcw size={15} /> Reiniciar
            </button>
            <button type="submit" className="btn btn-primary btn-lg" disabled={!canSubmit}>
              Guardar salto <ArrowRight size={17} />
            </button>
          </div>
          {!canSubmit && (
            <p className="tiny muted studio-submit-hint">
              {mode === "video"
                ? "Marca despegue y aterrizaje en el vídeo para guardar."
                : "Introduce una altura entre 5 y 150 cm."}
            </p>
          )}
        </form>
      </div>

      <aside className="studio-aside">
        <div className="capture-guide">
          <p className="eyebrow">Cómo grabar</p>
          <h2>Cuatro cosas que cambian la medida.</h2>
          <ol>
            <li>
              <span>01</span>
              <div>
                <strong>Cámara fija y lateral</strong>
                <p>Trípode o móvil apoyado. A la altura de la cadera. Que se vean pies y cabeza.</p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <strong>60 fps si puedes</strong>
                <p>A 30 fps, un fotograma son 33 ms. A 60, la mitad. Más precisión, menos excusa.</p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <strong>Luz frontal, fondo limpio</strong>
                <p>Contraluz y fondos con líneas cruzan la medición. Busca una pared lisa.</p>
              </div>
            </li>
            <li>
              <span>04</span>
              <div>
                <strong>Misma puesta en escena</strong>
                <p>Para comparar, repite encuadre, distancia, calzado y superficie.</p>
              </div>
            </li>
          </ol>
        </div>

        <div className="physics-card">
          <Flag size={18} />
          <div>
            <strong>La cuenta que hay detrás</strong>
            <p>
              Altura = g · t² / 8. Con el tiempo entre despegue y aterrizaje, la altura sale de la
              física, no de una estimación por píxeles.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}

function round3(value: number): number {
  return Math.round(value * 1000) / 1000;
}

function formatSeconds(value: number): string {
  if (!Number.isFinite(value)) return "0,00 s";
  return `${value.toFixed(2).replace(".", ",")} s`;
}
