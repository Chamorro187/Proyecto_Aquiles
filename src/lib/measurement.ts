export const GRAVITY = 9.80665;

/** Altura de vuelo (cm) a partir del tiempo de vuelo (ms): h = g·t²/8. */
export function heightFromFlightTime(flightTimeMs: number): number {
  const t = flightTimeMs / 1000;
  return (GRAVITY * t * t * 100) / 8;
}

/** Tiempo de vuelo teórico (ms) para una altura (cm). */
export function flightTimeFromHeight(heightCm: number): number {
  const h = heightCm / 100;
  return Math.sqrt((8 * h) / GRAVITY) * 1000;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Percentil aproximado dentro de una población deportiva recreativa.
 * Referencias orientativas, no normativas: sirve para comparar, no para diagnosticar.
 */
export function jumpPercentile(heightCm: number, modality: "standing" | "approach"): number {
  const table =
    modality === "standing"
      ? [24, 30, 35, 40, 44, 48, 52, 56, 60, 65]
      : [30, 36, 42, 47, 52, 57, 61, 65, 70, 75];
  const below = table.filter((mark) => heightCm >= mark).length;
  const base = Math.round((below / table.length) * 100);
  return clamp(base, 1, 99);
}
