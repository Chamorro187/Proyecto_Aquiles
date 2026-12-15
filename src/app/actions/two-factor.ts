"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isDemoMode } from "@/lib/env";
import { requireUser } from "@/lib/auth";
import { readDb, updateDb } from "@/lib/demo-store";
import { setDemoSession } from "@/lib/demo-session";
import { recordLogin } from "@/lib/activity";
import { deliverLoginCode } from "@/lib/email";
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

  const db = await readDb();
  const user = db.users.find((item) => item.id === result.challenge.uid);
  if (!user) {
    redirect("/acceder?error=La%20cuenta%20ya%20no%20existe");
  }
  if (user.suspended) {
    redirect("/suspendido");
  }

  if (!isDemoMode()) {
    redirect("/acceder?error=La%20verificaci%C3%B3n%20por%20correo%20est%C3%A1%20disponible%20en%20modo%20demo");
  }

  await recordLogin(user.id, "password");
  await setDemoSession(user.id);
  redirect(safeNext(result.challenge.next));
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
  });
  const delivery = await deliverLoginCode(challenge.email, challenge.name, code);
  await setDemoCode(delivery.delivered ? null : code);
  redirect("/acceder/codigo?ok=enviado");
}

export async function toggleTwoFactorAction(formData: FormData): Promise<void> {
  const user = await requireUser("/app/ajustes");
  if (!isDemoMode()) {
    redirect("/app/ajustes?error=La%20verificaci%C3%B3n%20en%20dos%20pasos%20se%20configura%20en%20Supabase");
  }

  const enabled = formData.get("enabled") === "1";
  await updateDb((db) => {
    const stored = db.users.find((item) => item.id === user.id);
    if (stored) stored.twoFactorEnabled = enabled;
  });

  revalidatePath("/app/ajustes");
  redirect(`/app/ajustes?ok=2fa-${enabled ? "on" : "off"}`);
}
