"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { toggleLessonProgress, togglePlanWeek } from "@/lib/data";
import { isDemoMode } from "@/lib/env";
import { getT } from "@/lib/i18n";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { readDb, updateDb } from "@/lib/demo-store";

export async function toggleLessonAction(formData: FormData): Promise<void> {
  const user = await requireUser("/app/aprendizaje");
  const slug = String(formData.get("slug") ?? "");
  const redirectTo = String(formData.get("redirectTo") ?? "/app/aprendizaje");
  if (!slug) redirect(redirectTo);
  await toggleLessonProgress(user.id, slug);
  revalidatePath("/app/aprendizaje");
  revalidatePath(`/app/aprendizaje/${slug}`);
  revalidatePath("/app");
  redirect(redirectTo);
}

export async function togglePlanWeekAction(formData: FormData): Promise<void> {
  const user = await requireUser("/app/planes");
  const slug = String(formData.get("slug") ?? "");
  const week = Number(formData.get("week") ?? 0);
  const redirectTo = String(formData.get("redirectTo") ?? `/app/planes/${slug}`);
  if (!slug || !Number.isInteger(week) || week < 1) redirect(redirectTo);
  await togglePlanWeek(user.id, slug, week);
  revalidatePath(`/app/planes/${slug}`);
  revalidatePath("/app/planes");
  redirect(redirectTo);
}

export async function changePasswordAction(formData: FormData): Promise<void> {
  const { t } = await getT();
  const user = await requireUser("/app/ajustes");
  const current = String(formData.get("currentPassword") ?? "");
  const next = String(formData.get("newPassword") ?? "");
  if (next.length < 8) {
    redirect(
      `/app/ajustes?error=${encodeURIComponent(t("La nueva contraseña necesita 8 caracteres"))}`,
    );
  }

  if (isDemoMode()) {
    const db = await readDb();
    const stored = db.users.find((item) => item.id === user.id);
    if (!stored || stored.password !== current) {
      redirect(
        `/app/ajustes?error=${encodeURIComponent(t("La contraseña actual no coincide"))}`,
      );
    }
    await updateDb((data) => {
      const target = data.users.find((item) => item.id === user.id);
      if (target) target.password = next;
    });
    redirect("/app/ajustes?ok=password");
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({ password: next });
  if (error) {
    redirect(`/app/ajustes?error=${encodeURIComponent(t(error.message))}`);
  }
  redirect("/app/ajustes?ok=password");
}
