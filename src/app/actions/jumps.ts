"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { analyzeJump, createJump, deleteJump, getJump, updateProfile } from "@/lib/data";
import { getT } from "@/lib/i18n";
import type { JumpModality, Level } from "@/lib/types";

export async function createJumpAction(formData: FormData): Promise<void> {
  const { t } = await getT();
  const user = await requireUser("/app/medir");
  const modality = String(formData.get("modality") ?? "standing") as JumpModality;
  const source = String(formData.get("source") ?? "manual") as "video" | "manual";
  const heightCm = Number(formData.get("heightCm"));
  const flightRaw = String(formData.get("flightTimeMs") ?? "");
  const flightTimeMs = flightRaw ? Math.round(Number(flightRaw)) : null;
  const notes = String(formData.get("notes") ?? "").trim().slice(0, 600);
  const videoPath = String(formData.get("videoPath") ?? "").trim() || null;

  const fail = (message: string): never => {
    redirect(`/app/medir?error=${encodeURIComponent(message)}`);
  };

  if (modality !== "standing" && modality !== "approach") {
    fail(t("Modalidad no válida"));
  }
  if (!Number.isFinite(heightCm) || heightCm < 5 || heightCm > 150) {
    fail(t("La altura debe estar entre 5 y 150 cm"));
  }
  if (
    flightTimeMs !== null &&
    (!Number.isFinite(flightTimeMs) || flightTimeMs < 120 || flightTimeMs > 1500)
  ) {
    fail(t("Tiempo de vuelo fuera de rango"));
  }
  if (source === "video" && !flightTimeMs) {
    fail(t("Falta marcar el despegue y el aterrizaje"));
  }

  const jump = await createJump(user.id, {
    modality,
    heightCm: Math.round(heightCm * 10) / 10,
    flightTimeMs,
    source,
    videoPath,
    notes: notes || null,
  });
  revalidatePath("/app");
  revalidatePath("/app/historial");
  redirect(`/app/sesiones/${jump.id}?nueva=1`);
}

export async function analyzeJumpAction(formData: FormData): Promise<void> {
  const { t } = await getT();
  const user = await requireUser("/app");
  const id = String(formData.get("jumpId") ?? "");
  const jump = await getJump(id, user);
  if (!jump) {
    redirect(`/app/historial?error=${encodeURIComponent(t("Salto no encontrado"))}`);
  }

  let error: string | null = null;
  try {
    await analyzeJump(user, jump);
  } catch (cause) {
    error =
      cause instanceof Error ? t(cause.message) : t("No se pudo completar el análisis");
  }
  revalidatePath(`/app/sesiones/${id}`);
  revalidatePath("/app");
  if (error) {
    redirect(`/app/sesiones/${id}?error=${encodeURIComponent(error)}`);
  }
  redirect(`/app/sesiones/${id}?analizado=1`);
}

export async function deleteJumpAction(formData: FormData): Promise<void> {
  const user = await requireUser("/app/historial");
  const id = String(formData.get("jumpId") ?? "");
  if (id) await deleteJump(id, user.id);
  revalidatePath("/app/historial");
  revalidatePath("/app");
  redirect("/app/historial?ok=eliminado");
}

export async function updateProfileAction(formData: FormData): Promise<void> {
  const { t } = await getT();
  const user = await requireUser("/app/ajustes");
  const fullName = String(formData.get("fullName") ?? "").trim();
  const heightRaw = String(formData.get("heightCm") ?? "");
  const level = String(formData.get("level") ?? "") as Level;
  const goal = String(formData.get("goal") ?? "").trim();

  const fail = (message: string): never => {
    redirect(`/app/ajustes?error=${encodeURIComponent(message)}`);
  };

  if (fullName.length < 2) fail(t("Nombre demasiado corto"));
  if (!["Principiante", "Intermedio", "Avanzado"].includes(level)) {
    fail(t("Nivel no válido"));
  }
  const heightCm = heightRaw ? Number(heightRaw) : null;
  if (heightCm !== null && (!Number.isFinite(heightCm) || heightCm < 100 || heightCm > 250)) {
    fail(t("Altura fuera de rango"));
  }

  await updateProfile(user.id, {
    fullName,
    heightCm: heightCm === null ? null : Math.round(heightCm),
    level,
    goal: goal || null,
  });
  revalidatePath("/app", "layout");
  redirect("/app/ajustes?ok=perfil");
}
