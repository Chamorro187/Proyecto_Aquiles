"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isDemoMode } from "@/lib/env";
import { requireUser } from "@/lib/auth";
import { readDb, updateDb } from "@/lib/demo-store";
import { setDemoSession } from "@/lib/demo-session";
import { recordLogin } from "@/lib/activity";
import { deliverLoginCode, emailConfigured } from "@/lib/email";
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
  const code = String(formData.get("code") ?? "");
  if (code.replace(/\D/g, "").length !== 6) {
    redirect("/acceder/codigo?error=El%20c%C3%B3digo%20tiene%206%20d%C3%ADgitos");
  }

  const result = await checkChallengeCode(code);
  if (result.status === "expired") {
    redirect("/acceder?error=La%20verificaci%C3%B3n%20ha%20caducado.%20Entra%20de%20nuevo");
  }
  if (result.status === "locked") {
    redirect("/acceder?error=Demasiados%20intentos.%20Entra%20de%20nuevo%20para%20pedir%20otro%20c%C3%B3digo");
  }
  if (result.status === "invalid") {
    redirect(
      `/acceder/codigo?error=C%C3%B3digo%20incorrecto.%20Te%20quedan%20${result.remaining}%20intentos`,
    );
  }

  const challenge = result.challenge;

  if (isDemoMode()) {
    const db = await readDb();
    const user = db.users.find((item) => item.id === challenge.uid);
    if (!user) {
      redirect("/acceder?error=La%20cuenta%20ya%20no%20existe");
    }
    if (user.suspended) {
      redirect("/suspendido");
    }
    await recordLogin(user.id, "password");
    await setDemoSession(user.id);
    redirect(safeNext(challenge.next));
  }

  if (!challenge.refreshToken) {
    redirect("/acceder?error=La%20verificaci%C3%B3n%20ha%20caducado.%20Entra%20de%20nuevo");
  }

  const admin = createSupabaseAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("suspended")
    .eq("id", challenge.uid)
    .maybeSingle();
  if (!profile) {
    redirect("/acceder?error=La%20cuenta%20ya%20no%20existe");
  }
  if (profile.suspended) {
    redirect("/suspendido");
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.refreshSession({
    refresh_token: challenge.refreshToken,
  });
  if (error) {
    redirect("/acceder?error=La%20verificaci%C3%B3n%20ha%20caducado.%20Entra%20de%20nuevo");
  }

  await recordLogin(challenge.uid, "password");
  redirect(safeNext(challenge.next));
}

export async function resendTwoFactorAction(): Promise<void> {
  const challenge = await readChallenge();
  if (!challenge) {
    redirect("/acceder?error=La%20verificaci%C3%B3n%20ha%20caducado.%20Entra%20de%20nuevo");
  }

  const { code } = await issueChallenge({
    uid: challenge.uid,
    email: challenge.email,
    name: challenge.name,
    next: challenge.next,
    refreshToken: challenge.refreshToken,
  });
  const delivery = await deliverLoginCode(challenge.email, challenge.name, code);

  if (!isDemoMode()) {
    if (!delivery.delivered) {
      redirect(
        "/acceder/codigo?error=No%20se%20pudo%20enviar%20el%20correo.%20Int%C3%A9ntalo%20de%20nuevo",
      );
    }
    redirect("/acceder/codigo?ok=enviado");
  }

  await setDemoCode(delivery.delivered ? null : code);
  redirect("/acceder/codigo?ok=enviado");
}

export async function toggleTwoFactorAction(formData: FormData): Promise<void> {
  const user = await requireUser("/app/ajustes");
  const enabled = formData.get("enabled") === "1";

  if (enabled && !emailConfigured()) {
    redirect(
      "/app/ajustes?error=Configura%20Resend%20antes%20de%20activar%20la%20verificaci%C3%B3n%20en%20dos%20pasos",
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
        `/app/ajustes?error=${encodeURIComponent("No se pudo guardar la verificación en dos pasos")}`,
      );
    }
  }

  revalidatePath("/app/ajustes");
  redirect(`/app/ajustes?ok=2fa-${enabled ? "on" : "off"}`);
}
