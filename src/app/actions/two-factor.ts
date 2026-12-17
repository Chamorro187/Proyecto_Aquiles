"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isDemoMode } from "@/lib/env";
import { requireUser } from "@/lib/auth";
import { readDb, updateDb } from "@/lib/demo-store";
import { setDemoSession } from "@/lib/demo-session";
import { recordLogin } from "@/lib/activity";
import { deliverLoginCode, emailConfigured } from "@/lib/email";
import { getT } from "@/lib/i18n";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  checkChallengeCode,
  issueChallenge,
  readChallenge,
  setDemoCode,
} from "@/lib/two-factor";

function safeNext(value: string): string {
  return value.startsWith("/") && !value.startsWith("//") ? value : "/app";
}

export async function verifyTwoFactorAction(formData: FormData): Promise<void> {
  const { t } = await getT();
  const code = String(formData.get("code") ?? "");
  if (code.replace(/\D/g, "").length !== 6) {
    redirect(`/acceder/codigo?error=${encodeURIComponent(t("El código tiene 6 dígitos"))}`);
  }

  const result = await checkChallengeCode(code);
  if (result.status === "expired") {
    redirect(`/acceder?error=${encodeURIComponent(t("La verificación ha caducado. Entra de nuevo"))}`);
  }
  if (result.status === "locked") {
    redirect(
      `/acceder?error=${encodeURIComponent(t("Demasiados intentos. Entra de nuevo para pedir otro código"))}`,
    );
  }
  if (result.status === "invalid") {
    redirect(
      `/acceder/codigo?error=${encodeURIComponent(t("Código incorrecto. Te quedan {n} intentos", { n: result.remaining }))}`,
    );
  }

  const challenge = result.challenge;
  if (challenge.purpose === "register") {
    redirect(`/registro?error=${encodeURIComponent(t("La verificación ha caducado. Entra de nuevo"))}`);
  }

  if (isDemoMode()) {
    const db = await readDb();
    const user = db.users.find((item) => item.id === challenge.uid);
    if (!user) {
      redirect(`/acceder?error=${encodeURIComponent(t("La cuenta ya no existe"))}`);
    }
    if (user.suspended) {
      redirect("/suspendido");
    }
    await recordLogin(user.id, "password");
    await setDemoSession(user.id);
    redirect(safeNext(challenge.next));
  }

  if (!challenge.refreshToken) {
    redirect(`/acceder?error=${encodeURIComponent(t("La verificación ha caducado. Entra de nuevo"))}`);
  }

  const admin = createSupabaseAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("suspended")
    .eq("id", challenge.uid)
    .maybeSingle();
  if (!profile) {
    redirect(`/acceder?error=${encodeURIComponent(t("La cuenta ya no existe"))}`);
  }
  if (profile.suspended) {
    redirect("/suspendido");
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.refreshSession({
    refresh_token: challenge.refreshToken,
  });
  if (error) {
    redirect(`/acceder?error=${encodeURIComponent(t("La verificación ha caducado. Entra de nuevo"))}`);
  }

  await recordLogin(challenge.uid, "password");
  redirect(safeNext(challenge.next));
}

export async function resendTwoFactorAction(): Promise<void> {
  const { locale, t } = await getT();
  const challenge = await readChallenge();
  if (!challenge || challenge.purpose === "register") {
    redirect(`/acceder?error=${encodeURIComponent(t("La verificación ha caducado. Entra de nuevo"))}`);
  }

  const { code } = await issueChallenge({
    uid: challenge.uid,
    email: challenge.email,
    name: challenge.name,
    next: challenge.next,
    refreshToken: challenge.refreshToken,
  });
  const delivery = await deliverLoginCode(challenge.email, challenge.name, code, locale);

  if (!isDemoMode()) {
    if (!delivery.delivered) {
      redirect(
        `/acceder/codigo?error=${encodeURIComponent(t("No se pudo enviar el correo. Inténtalo de nuevo"))}`,
      );
    }
    redirect("/acceder/codigo?ok=enviado");
  }

  await setDemoCode(delivery.delivered ? null : code);
  redirect("/acceder/codigo?ok=enviado");
}

export async function toggleTwoFactorAction(formData: FormData): Promise<void> {
  const { t } = await getT();
  const user = await requireUser("/app/ajustes");
  const enabled = formData.get("enabled") === "1";

  if (enabled && !emailConfigured()) {
    redirect(
      `/app/ajustes?error=${encodeURIComponent(t("Configura Resend antes de activar la verificación en dos pasos"))}`,
    );
  }

  if (isDemoMode()) {
    await updateDb((db) => {
      const stored = db.users.find((item) => item.id === user.id);
      if (stored) stored.twoFactorEnabled = enabled;
    });
  } else {
    const admin = createSupabaseAdminClient();
    const { error } = await admin
      .from("profiles")
      .update({ two_factor_enabled: enabled })
      .eq("id", user.id);
    if (error) {
      redirect(
        `/app/ajustes?error=${encodeURIComponent(t("No se pudo guardar la verificación en dos pasos"))}`,
      );
    }
  }

  revalidatePath("/app/ajustes");
  redirect(`/app/ajustes?ok=2fa-${enabled ? "on" : "off"}`);
}
