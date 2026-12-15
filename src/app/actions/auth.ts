"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isDemoMode, siteUrl } from "@/lib/env";
import { readDb, updateDb } from "@/lib/demo-store";
import { clearDemoSession, setDemoSession } from "@/lib/demo-session";
import { recordLogin } from "@/lib/activity";
import { deliverLoginCode } from "@/lib/email";
import { issueChallenge, setDemoCode } from "@/lib/two-factor";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

function safeNext(value: FormDataEntryValue | null): string {
  const raw = typeof value === "string" ? value : "/app";
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return "/app";
}

function emailOf(value: FormDataEntryValue | null): string {
  return String(value ?? "").trim().toLowerCase();
}

export async function loginAction(formData: FormData): Promise<void> {
  const email = emailOf(formData.get("email"));
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));
  const demoQuick = formData.get("demo") === "1";

  if (!email || !password) {
    redirect(`/acceder?error=Completa%20correo%20y%20contrase%C3%B1a&next=${encodeURIComponent(next)}`);
  }

  if (isDemoMode()) {
    const db = await readDb();
    const user = db.users.find(
      (item) => item.email.toLowerCase() === email && item.password === password,
    );
    if (!user) {
      redirect(`/acceder?error=Correo%20o%20contrase%C3%B1a%20incorrectos&next=${encodeURIComponent(next)}`);
    }
    if (user.suspended) {
      redirect("/suspendido");
    }
    if (user.twoFactorEnabled) {
      const { code } = await issueChallenge({
        uid: user.id,
        email: user.email,
        name: user.fullName,
        next,
      });
      const delivery = await deliverLoginCode(user.email, user.fullName, code);
      await setDemoCode(delivery.delivered ? null : code);
      redirect("/acceder/codigo");
    }
    await recordLogin(user.id, demoQuick ? "demo" : "password");
    await setDemoSession(user.id);
    redirect(next);
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    redirect(`/acceder?error=${encodeURIComponent(error.message)}&next=${encodeURIComponent(next)}`);
  }
  redirect(next);
}

export async function registerAction(formData: FormData): Promise<void> {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = emailOf(formData.get("email"));
  const password = String(formData.get("password") ?? "");
  const accepted = formData.get("accepted") === "on";

  if (fullName.length < 2) {
    redirect("/registro?error=Escribe%20tu%20nombre");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect("/registro?error=Correo%20no%20v%C3%A1lido");
  }
  if (password.length < 8) {
    redirect("/registro?error=La%20contrase%C3%B1a%20necesita%208%20caracteres%20como%20m%C3%ADnimo");
  }
  if (!accepted) {
    redirect("/registro?error=Acepta%20las%20condiciones%20para%20continuar");
  }

  if (isDemoMode()) {
    const id = randomUUID();
    await updateDb((db) => {
      if (db.users.some((user) => user.email.toLowerCase() === email)) {
        throw new Error("Ese correo ya tiene cuenta.");
      }
      const profile: Profile = {
        id,
        email,
        fullName,
        role: "player",
        avatarUrl: null,
        heightCm: null,
        level: "Principiante",
        goal: "Mejorar mi salto",
        proUntil: null,
        suspended: false,
        createdAt: new Date().toISOString(),
      };
      db.users.push({ ...profile, password });
    }).catch(() => {
      redirect("/registro?error=Ese%20correo%20ya%20tiene%20cuenta");
    });
    await recordLogin(id, "registro");
    await setDemoSession(id);
    redirect("/app?bienvenida=1");
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${siteUrl()}/auth/callback?next=/app`,
      data: { full_name: fullName },
    },
  });
  if (error) {
    redirect(`/registro?error=${encodeURIComponent(error.message)}`);
  }
  if (data.session) {
    redirect("/app?bienvenida=1");
  }
  redirect("/acceder?mensaje=revisa-correo");
}

export async function logoutAction(): Promise<void> {
  if (isDemoMode()) {
    await clearDemoSession();
    redirect("/");
  }
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function recoverPasswordAction(formData: FormData): Promise<void> {
  const email = emailOf(formData.get("email"));
  if (!email) redirect("/recuperar?error=Escribe%20tu%20correo");
  if (isDemoMode()) {
    redirect("/recuperar?mensaje=En%20modo%20demo%20usa%20las%20cuentas%20de%20prueba");
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl()}/auth/callback?next=/app/ajustes`,
  });
  if (error) redirect(`/recuperar?error=${encodeURIComponent(error.message)}`);
  redirect("/recuperar?mensaje=Te%20hemos%20enviado%20un%20enlace");
}
