"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { isDemoMode } from "@/lib/env";
import { getT } from "@/lib/i18n";
import {
  deleteCertification,
  saveCertification,
  validateCertification,
} from "@/lib/certifications";
import {
  adminSetUserRole,
  createTrainerProfile,
  deleteTrainerProfile,
  getTrainerByUserId,
} from "@/lib/data";
import {
  DEFAULT_TRAINER_BIO,
  cleanTrainerLanguages,
  cleanTrainerLevel,
  cleanTrainerPriceCents,
  cleanTrainerSpecialties,
} from "@/lib/trainer-options";

/**
 * Un jugador con cuenta puede solicitar el alta de entrenador subiendo su título.
 * Crea el perfil pendiente de verificación y cambia el rol de la cuenta.
 */
export async function applyTrainerAction(formData: FormData): Promise<void> {
  const { t } = await getT();
  const user = await requireUser("/app/entrenador");
  const fail = (message: string): never =>
    redirect(`/app/entrenador?error=${encodeURIComponent(message)}`);

  if (await getTrainerByUserId(user.id)) {
    redirect("/app/entrenador");
  }

  const federation = String(formData.get("federation") ?? "").trim();
  const certificationId = String(formData.get("certificationId") ?? "").trim();
  if (federation.length < 2) fail(t("Escribe tu federación o entidad certificadora"));
  if (certificationId.length < 3) fail(t("Escribe el número de tu título"));

  const rawFile = formData.get("certification");
  const check = validateCertification(rawFile);
  if (!check.ok) {
    fail(
      check.code === "missing"
        ? t("Sube tu título de entrenador para continuar")
        : check.code === "size"
          ? t("El título no puede superar 10 MB")
          : t("El título debe ser PDF, JPG o PNG"),
    );
  }
  const file = rawFile as File;

  let saved: { path: string; fileName: string } | null = null;
  let trainerId: string | null = null;
  try {
    saved = await saveCertification(user.id, file);
    const trainer = await createTrainerProfile({
      userId: user.id,
      displayName: user.fullName,
      federation,
      certificationId,
      priceCents: cleanTrainerPriceCents(formData.get("price")),
      specialties: cleanTrainerSpecialties(formData.getAll("specialties")),
      languages: cleanTrainerLanguages(formData.getAll("languages")),
      level: cleanTrainerLevel(formData.get("level")),
      bio: String(formData.get("bio") ?? "").trim().slice(0, 1200) || DEFAULT_TRAINER_BIO,
      certificationPath: isDemoMode() ? saved.path : null,
      certificationFileName: saved.fileName,
    });
    trainerId = trainer.id;
    await adminSetUserRole(user.id, "trainer");
  } catch (cause) {
    console.error("[entrenador] alta desde el panel:", cause);
    if (trainerId) {
      try {
        await deleteTrainerProfile(trainerId);
      } catch (cleanupError) {
        console.error("[entrenador] limpieza del perfil:", cleanupError);
      }
    }
    if (saved) await deleteCertification(saved.path);
    fail(t("No se pudo guardar el título de entrenador. Inténtalo de nuevo"));
  }

  revalidatePath("/app", "layout");
  redirect("/app/entrenador?bienvenida=1");
}
