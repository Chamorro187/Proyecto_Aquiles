"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { analyzeJump, createJump, deleteJump, getJump, updateProfile } from "@/lib/data";
import type { JumpModality, Level } from "@/lib/types";

export async function createJumpAction(formData: FormData): Promise<void> {
  const user = await requireUser("/app/medir");
  const modality = String(formData.get("modality") ?? "standing") as JumpModality;
  const source = String(formData.get("source") ?? "manual") as "video" | "manual";
  const heightCm = Number(formData.get("heightCm"));
  const flightRaw = String(formData.get("flightTimeMs") ?? "");
  const flightTimeMs = flightRaw ? Math.round(Number(flightRaw)) : null;
  const notes = String(formData.get("notes") ?? "").trim().slice(0, 600);
  const videoPath = String(formData.get("videoPath") ?? "").trim() || null;

  if (modality !== "standing" && modality !== "approach") {
    redirect("/app/medir?error=Modalidad%20no%20v%C3%A1lida");
  }
  if (!Number.isFinite(heightCm) || heightCm < 5 || heightCm > 150) {
    redirect("/app/medir?error=La%20altura%20debe%20estar%20entre%205%20y%20150%20cm");
  }
  if (flightTimeMs !== null && (!Number.isFinite(flightTimeMs) || flightTimeMs < 120 || flightTimeMs > 1500)) {
    redirect("/app/medir?error=Tiempo%20de%20vuelo%20fuera%20de%20rango");
  }
  if (source === "video" && !flightTimeMs) {
    redirect("/app/medir?error=Falta%20marcar%20el%20despegue%20y%20el%20aterrizaje");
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
  const user = await requireUser("/app");
  const id = String(formData.get("jumpId") ?? "");
  const jump = await getJump(id, user);
  if (!jump) redirect("/app/historial?error=Salto%20no%20encontrado");

  let error: string | null = null;
  try {
    await analyzeJump(user, jump);
  } catch (cause) {
    error = cause instanceof Error ? cause.message : "No se pudo completar el análisis";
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
  const user = await requireUser("/app/ajustes");
  const fullName = String(formData.get("fullName") ?? "").trim();
  const heightRaw = String(formData.get("heightCm") ?? "");
  const level = String(formData.get("level") ?? "") as Level;
  const goal = String(formData.get("goal") ?? "").trim();

  if (fullName.length < 2) redirect("/app/ajustes?error=Nombre%20demasiado%20corto");
  if (!["Principiante", "Intermedio", "Avanzado"].includes(level)) {
    redirect("/app/ajustes?error=Nivel%20no%20v%C3%A1lido");
  }
  const heightCm = heightRaw ? Number(heightRaw) : null;
  if (heightCm !== null && (!Number.isFinite(heightCm) || heightCm < 100 || heightCm > 250)) {
    redirect("/app/ajustes?error=Altura%20fuera%20de%20rango");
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
