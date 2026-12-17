import "server-only";
import { buildLocalAnalysis } from "./analysis";
import type { Locale } from "./i18n-shared";
import type { AIAnalysis, AIQuota, Finding, JumpSession, Profile } from "./types";

type ModelPayload = {
  summary?: string;
  score?: number;
  findings?: { area?: string; severity?: string; title?: string; detail?: string }[];
  recommendations?: { title?: string; detail?: string; drill?: string }[];
};

function sanitizeText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/**
 * Si hay OPENAI_API_KEY, el motor local calcula la base técnica y el modelo
 * reescribe el diagnóstico con el contexto del atleta. Si la llamada falla,
 * devuelve el análisis local completo en lugar de una pantalla vacía.
 */
export async function enrichAnalysis(
  jump: JumpSession,
  profile: Profile,
  quota: AIQuota,
  history: JumpSession[],
  locale: Locale = "es",
): Promise<AIAnalysis> {
  const local = buildLocalAnalysis(jump, profile, quota, history, locale);
  const key = process.env.OPENAI_API_KEY;
  if (!key) return local;

  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  const historySummary = history
    .slice(0, 6)
    .map((item) => `${item.measuredAt.slice(0, 10)} · ${item.modality} · ${item.heightCm} cm`)
    .join("\n");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 18_000);

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.35,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "Eres analista de salto vertical y fuerza aplicada. Escribes en " +
              (locale === "en" ? "inglés" : "español") +
              ", en tono técnico y directo, sin promesas médicas. " +
              "Recibes métricas verificadas y devuelves SOLO JSON con: summary (máx. 70 palabras), score (0-100), " +
              "findings (2-4 objetos con area, severity alta|media|baja, title, detail) y recommendations (3 objetos con title, detail, drill). " +
              "No inventes datos de vídeo que no aparezcan. Si la medición es incoherente, dilo y pide repetirla.",
          },
          {
            role: "user",
            content:
              `Atleta: ${profile.fullName}, nivel ${profile.level}, altura ${profile.heightCm ?? "sin dato"} cm, objetivo: ${profile.goal ?? "mejorar salto"}.\n` +
              `Salto: ${jump.heightCm} cm, modalidad ${jump.modality}, tiempo de vuelo ${jump.flightTimeMs ?? "no registrado"} ms, fuente ${jump.source}.\n` +
              `Notas del atleta: ${jump.notes ?? "ninguna"}.\n` +
              `Historial reciente:\n${historySummary || "sin historial"}.\n` +
              `Diagnóstico base del motor local:\n${JSON.stringify(local.findings)}\n` +
              `Recomendaciones base:\n${JSON.stringify(local.recommendations)}`,
          },
        ],
      }),
    });
    if (!response.ok) throw new Error(`OpenAI ${response.status}`);
    const json = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = json.choices?.[0]?.message?.content;
    if (!content) throw new Error("Respuesta vacía");
    const payload = JSON.parse(content) as ModelPayload;

    const findings: Finding[] = (payload.findings ?? [])
      .slice(0, 4)
      .map((item): Finding => ({
        area: sanitizeText(item.area, 40) || "Técnica",
        severity:
          item.severity === "alta" || item.severity === "baja" ? item.severity : ("media" as const),
        title: sanitizeText(item.title, 90),
        detail: sanitizeText(item.detail, 320),
      }))
      .filter((item) => item.title && item.detail);

    const recommendations = (payload.recommendations ?? [])
      .slice(0, 3)
      .map((item, index) => ({
        priority: index + 1,
        title: sanitizeText(item.title, 90),
        detail: sanitizeText(item.detail, 320),
        drill: sanitizeText(item.drill, 120),
        lessonSlug: local.recommendations[index]?.lessonSlug ?? null,
      }))
      .filter((item) => item.title && item.detail);

    const score = Math.round(
      Math.min(100, Math.max(0, typeof payload.score === "number" ? payload.score : local.score)),
    );
    const summary = sanitizeText(payload.summary, 600) || local.summary;

    return {
      ...local,
      score,
      summary,
      findings: findings.length >= 2 ? findings : local.findings,
      recommendations: recommendations.length === 3 ? recommendations : local.recommendations,
      engine: `OpenAI · ${model}`,
    };
  } catch {
    return local;
  } finally {
    clearTimeout(timer);
  }
}
