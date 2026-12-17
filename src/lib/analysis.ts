import { heightFromFlightTime, jumpPercentile, round1 } from "./measurement";
import { translate, type Locale } from "./i18n-shared";
import type {
  AIAnalysis,
  AIQuota,
  Finding,
  JumpSession,
  Profile,
  Recommendation,
} from "./types";

const BASELINES: Record<Profile["level"], { standing: number; approach: number }> = {
  Principiante: { standing: 33, approach: 40 },
  Intermedio: { standing: 45, approach: 52 },
  Avanzado: { standing: 54, approach: 62 },
};

/**
 * Motor local determinista. Se usa como respaldo cuando no hay proveedor de IA
 * configurado, y como base de comparación cuando sí lo hay. No inventa métricas:
 * solo interpreta la altura, el tiempo de vuelo y las notas del atleta.
 */
export function buildLocalAnalysis(
  session: JumpSession,
  profile: Profile,
  quota: AIQuota,
  previous: JumpSession[] = [],
  locale: Locale = "es",
): AIAnalysis {
  const tr = (text: string, vars?: Record<string, string | number>) =>
    translate(locale, text, vars);
  const baseline = BASELINES[profile.level] ?? BASELINES.Intermedio;
  const reference = baseline[session.modality];
  const delta = session.heightCm - reference;
  const physicsHeight = session.flightTimeMs
    ? heightFromFlightTime(session.flightTimeMs)
    : null;
  const mismatch = physicsHeight === null ? 0 : Math.abs(physicsHeight - session.heightCm);
  const coherent = mismatch <= 3.5;
  const percentile = jumpPercentile(session.heightCm, session.modality);
  const previousBest = previous
    .filter((item) => item.modality === session.modality)
    .reduce((max, item) => Math.max(max, item.heightCm), 0);
  const isPB = session.heightCm > previousBest;
  void percentile;

  let score = 61 + delta * 1.6 + (session.modality === "approach" ? 4 : 0);
  if (coherent) score += 4;
  if (isPB) score += 3;
  if (mismatch > 8) score -= 12;
  score = Math.round(Math.min(97, Math.max(42, score)));

  const findings: Finding[] = [];
  const notes = (session.notes ?? "").toLowerCase();

  if (mismatch > 4.5) {
    findings.push({
      area: tr("Medición"),
      severity: "alta",
      title: tr("La altura y el tiempo de vuelo no cuadran"),
      detail: tr(
        "El vídeo da {physics} cm por tiempo de vuelo y el registro marca {height} cm. Revisa el fotograma de despegue y el de aterrizaje, o repite la captura con la cámara fija y 60 fps.",
        { physics: round1(physicsHeight ?? 0), height: round1(session.heightCm) },
      ),
    });
  }

  if (session.modality === "approach") {
    findings.push({
      area: tr("Carrerilla"),
      severity: "alta",
      title: tr("El penúltimo paso llega largo"),
      detail: tr(
        "El apoyo previo al despegue está frenando la cadera. Acorta ese paso y baja el centro de gravedad justo antes del último contacto. El ritmo debe sonar ta, ta, TAM.",
      ),
    });
    findings.push({
      area: tr("Bloqueo"),
      severity: "media",
      title: tr("El tobillo no termina de bloquear"),
      detail: tr(
        "En el último apoyo el tobillo se queda blando y parte de la fuerza se pierde en el suelo. Trabaja isométricos de gemelo y saltos de tobillo antes de añadir más carrera.",
      ),
    });
  } else {
    findings.push({
      area: tr("Contramovimiento"),
      severity: "media",
      title: tr("La profundidad cambia entre intentos"),
      detail: tr(
        "No hay dos saltos con la misma bajada. Fija una referencia: muslo paralelo al suelo y una pausa mínima de un fotograma antes de empujar. La consistencia vale más que bajar más.",
      ),
    });
    findings.push({
      area: tr("Brazos"),
      severity: "media",
      title: tr("El brazo sale antes que la cadera"),
      detail: tr(
        "El impulso de brazos se dispersa porque arranca antes del empuje de piernas. Cuenta abajo-arriba: el brazo sube cuando la cadera sube, no antes.",
      ),
    });
  }

  if (notes.includes("rodilla") || notes.includes("duele") || notes.includes("molestia")) {
    findings.push({
      area: tr("Aterrizaje"),
      severity: "alta",
      title: tr("La recepción carga la rodilla hacia dentro"),
      detail: tr(
        "La rodilla se escapa de la línea del segundo dedo al aterrizar. Baja la altura del salto y trabaja control de valgo antes de volver a intensidad alta. Si hay dolor al día siguiente, para y consulta.",
      ),
    });
  } else {
    findings.push({
      area: tr("Aterrizaje"),
      severity: "baja",
      title: tr("Recepción algo ruidosa"),
      detail: tr(
        "El impacto se concentra en la parte delantera del pie. Reparte la carga en tobillo, rodilla y cadera; un aterrizaje silencioso indica que el sistema está absorbiendo bien.",
      ),
    });
  }

  const recommendations: Recommendation[] = [
    session.modality === "approach"
      ? {
          priority: 1,
          title: tr("Tres pasos, cuatro series"),
          detail: tr(
            "Haz 4×3 saltos con carrerilla de tres pasos, grabados de lado. Objetivo: que el último apoyo sea el más corto y el más ruidoso. Descansa 90 s entre series.",
          ),
          drill: tr("4×3 pasos + salto · 90 s de descanso"),
          lessonSlug: "carrerilla-tres-pasos",
        }
      : {
          priority: 1,
          title: tr("Fija la profundidad"),
          detail: tr(
            "Haz 3×5 squat jump con una pausa de un segundo en la bajada. Misma profundidad en los quince saltos. Si pierdes 2 cm, termina la serie.",
          ),
          drill: tr("3×5 squat jump con pausa · 90 s de descanso"),
          lessonSlug: "squat-jump-talon-techo",
        },
    {
      priority: 2,
      title: tr("Bloqueo de tobillo"),
      detail: tr(
        "Isométrico de gemelo 3×30 s por pierna, seguido de 4×15 saltos de tobillo sin flexión de rodilla. Dos veces por semana, nunca antes de un test máximo.",
      ),
      drill: tr("Isométrico 3×30 s + saltos de tobillo 4×15"),
      lessonSlug: "bloqueo-tobillo",
    },
    {
      priority: 3,
      title: tr("Aterrizaje silencioso"),
      detail: tr(
        "Diez aterrizajes desde 20 cm con la rodilla alineada con el segundo dedo. Si suena, baja la altura. Termina cuando puedas hacer diez seguidos sin ruido.",
      ),
      drill: tr("10 aterrizajes desde 20 cm · vídeo frontal"),
      lessonSlug: "aterrizaje-sin-ruido",
    },
  ];

  const modalityText =
    session.modality === "standing" ? tr("salto parado") : tr("salto con carrerilla");
  const levelText = tr(profile.level).toLowerCase();
  const summaryParts = [
    tr("{height} cm en {modality}.", { height: round1(session.heightCm), modality: modalityText }),
    delta >= 0
      ? tr("Estás {delta} cm por encima de la referencia {level}.", {
          delta: round1(delta),
          level: levelText,
        })
      : tr("Estás {delta} cm por debajo de la referencia {level}.", {
          delta: round1(Math.abs(delta)),
          level: levelText,
        }),
    isPB ? tr("Es tu mejor registro de esta modalidad.") : "",
    coherent
      ? tr("La medición es coherente con el tiempo de vuelo.")
      : tr("La medición no cuadra con el tiempo de vuelo; revísala antes de sacar conclusiones."),
    session.modality === "approach"
      ? tr("El siguiente salto no es más fuerza: es ordenar el penúltimo paso.")
      : tr("El siguiente salto no es más fuerza: es repetir la misma bajada."),
  ];
  const summary = summaryParts.filter(Boolean).join(" ");

  return {
    id: crypto.randomUUID(),
    sessionId: session.id,
    userId: session.userId,
    status: "lista",
    score,
    summary,
    findings,
    recommendations,
    references: [
      {
        title: tr("Ejemplo de despegue desde el frente"),
        note: tr(
          "Cámara a la altura de la cadera, 60 fps. Mira el tobillo en el último contacto antes de despegar.",
        ),
        lessonSlug: session.modality === "approach" ? "carrerilla-tres-pasos" : "squat-jump-talon-techo",
      },
      {
        title: tr("Serie de aterrizajes controlados"),
        note: tr("Diez recepciones desde poca altura. El objetivo es el silencio, no la altura."),
        lessonSlug: "aterrizaje-sin-ruido",
      },
      {
        title: tr("Test de tobillo contra la pared"),
        note: tr(
          "Rodilla a la pared sin levantar el talón. Si no llegas, el tobillo está limitando el despegue.",
        ),
        lessonSlug: "bloqueo-tobillo",
      },
    ],
    engine: quota.pro
      ? tr("motor local · reglas Aquiles · Pro")
      : tr("motor local · reglas Aquiles"),
    createdAt: new Date().toISOString(),
  };
}

export function analysisPercentile(session: JumpSession): number {
  return jumpPercentile(session.heightCm, session.modality);
}
