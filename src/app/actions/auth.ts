"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isDemoMode, siteUrl } from "@/lib/env";
import { readDb, updateDb } from "@/lib/demo-store";
import { clearDemoSession, setDemoSession } from "@/lib/demo-session";
import { recordLogin } from "@/lib/activity";
import { deliverLoginCode, deliverRegisterCode } from "@/lib/email";
import { getT } from "@/lib/i18n";
import {
  checkChallengeCode,
  clearChallenge,
  issueChallenge,
  readChallenge,
  setDemoCode,
} from "@/lib/two-factor";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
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
  const { locale, t } = await getT();
  const email = emailOf(formData.get("email"));
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));
  const demoQuick = formData.get("demo") === "1";

  if (!email || !password) {
    redirect(
      `/acceder?error=${encodeURIComponent(t("Completa correo y contraseña"))}&next=${encodeURIComponent(next)}`,
    );
  }

  if (isDemoMode()) {
    const db = await readDb();
    const user = db.users.find(
      (item) => item.email.toLowerCase() === email && item.password === password,
    );
    if (!user) {
      redirect(
        `/acceder?error=${encodeURIComponent(t("Correo o contraseña incorrectos"))}&next=${encodeURIComponent(next)}`,
      );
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
      const delivery = await deliverLoginCode(user.email, user.fullName, code, locale);
      await setDemoCode(delivery.delivered ? null : code);
      redirect("/acceder/codigo");
    }
    await recordLogin(user.id, demoQuick ? "demo" : "password");
    await setDemoSession(user.id);
    redirect(next);
  }

  // Comprueba las credenciales contra Supabase Auth sin abrir sesión todavía:
  // si la cuenta tiene verificación en dos pasos, la sesión se abre al validar el código.
  const authUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const tokenResponse = await fetch(`${authUrl}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {
      apikey: anonKey ?? "",
      Authorization: `Bearer ${anonKey ?? ""}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  });
  if (!tokenResponse.ok) {
    let errorCode = "";
    try {
      const failure = (await tokenResponse.json()) as { error_code?: string; error?: string };
      errorCode = failure.error_code ?? failure.error ?? "";
    } catch {
      // Respuesta sin JSON: se trata como credenciales incorrectas.
    }

    if (/email_not_confirmed/i.test(errorCode)) {
      const admin = createSupabaseAdminClient();
      const { data: account } = await admin
        .from("profiles")
        .select("id, full_name")
        .eq("email", email)
        .maybeSingle();
      if (account) {
        const name = (account.full_name as string | null) || email.split("@")[0];
        const { code } = await issueChallenge({
          uid: account.id as string,
          email,
          name,
          next,
          purpose: "register",
        });
        const delivery = await deliverRegisterCode(email, name, code, locale);
        if (delivery.delivered) {
          redirect("/registro/verificar?reenviado=1");
        }
        await clearChallenge();
        redirect(
          `/acceder?error=${encodeURIComponent(t("No se pudo enviar el código de verificación. Inténtalo de nuevo"))}&next=${encodeURIComponent(next)}`,
        );
      }
    }

    const message =
      tokenResponse.status === 429
        ? t("Demasiados intentos. Espera un momento antes de volver a probar")
        : t("Correo o contraseña incorrectos");
    redirect(`/acceder?error=${encodeURIComponent(message)}&next=${encodeURIComponent(next)}`);
  }
  const session = (await tokenResponse.json()) as {
    access_token: string;
    refresh_token: string;
    user: { id: string; email?: string };
  };

  const admin = createSupabaseAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("email, full_name, suspended, two_factor_enabled")
    .eq("id", session.user.id)
    .maybeSingle();
  if (profile?.suspended) {
    redirect("/suspendido");
  }
  if (profile?.two_factor_enabled) {
    const accountEmail = (profile.email as string | null) || session.user.email || email;
    const name = (profile.full_name as string | null) || accountEmail.split("@")[0];
    const { code } = await issueChallenge({
      uid: session.user.id,
      email: accountEmail,
      name,
      next,
      refreshToken: session.refresh_token,
    });
    const delivery = await deliverLoginCode(accountEmail, name, code, locale);
    if (!delivery.delivered) {
      await clearChallenge();
      redirect(
        `/acceder?error=${encodeURIComponent(t("No se pudo enviar el código de verificación. Inténtalo de nuevo"))}&next=${encodeURIComponent(next)}`,
      );
    }
    redirect("/acceder/codigo");
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.setSession({
    access_token: session.access_token,
    refresh_token: session.refresh_token,
  });
  if (error) {
    redirect(`/acceder?error=${encodeURIComponent(error.message)}&next=${encodeURIComponent(next)}`);
  }
  await recordLogin(session.user.id, "password");
  redirect(next);
}

export async function registerAction(formData: FormData): Promise<void> {
  const { locale, t } = await getT();
  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = emailOf(formData.get("email"));
  const password = String(formData.get("password") ?? "");
  const accepted = formData.get("accepted") === "on";

  if (fullName.length < 2) {
    redirect(`/registro?error=${encodeURIComponent(t("Escribe tu nombre"))}`);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect(`/registro?error=${encodeURIComponent(t("Correo no válido"))}`);
  }
  if (password.length < 8) {
    redirect(`/registro?error=${encodeURIComponent(t("La contraseña necesita 8 caracteres como mínimo"))}`);
  }
  if (!accepted) {
    redirect(`/registro?error=${encodeURIComponent(t("Acepta las condiciones para continuar"))}`);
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
      redirect(`/registro?error=${encodeURIComponent(t("Ese correo ya tiene cuenta"))}`);
    });
    const { code } = await issueChallenge({
      uid: id,
      email,
      name: fullName,
      next: "/app?bienvenida=1",
      purpose: "register",
    });
    // En demo no se envía correo real: el código se muestra en la pantalla de verificación.
    await setDemoCode(code);
    redirect("/registro/verificar");
  }

  // Alta desde el servidor con el correo pendiente de confirmar: la cuenta no
  // puede entrar hasta introducir el código que se envía a su correo.
  const admin = createSupabaseAdminClient();
  const { data: created, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: false,
    user_metadata: { full_name: fullName },
  });
  if (error || !created.user) {
    const already = /already|registered|exists/i.test(error?.message ?? "");
    redirect(
      `/registro?error=${encodeURIComponent(already ? t("Ese correo ya tiene cuenta") : (error?.message ?? t("No se pudo crear la cuenta")))}`,
    );
  }

  const { code } = await issueChallenge({
    uid: created.user.id,
    email,
    name: fullName,
    next: "/app?bienvenida=1",
    purpose: "register",
  });
  const delivery = await deliverRegisterCode(email, fullName, code, locale);

  if (delivery.delivered) {
    redirect("/registro/verificar");
  }

  // El remitente gratuito de Resend (onboarding@resend.dev) solo entrega al
  // correo dueño de la cuenta; con cualquier otro destinatario rechaza el envío.
  // Sin código entregado la cuenta quedaría bloqueada, así que se confirma y se
  // abre la sesión como antes. Con un dominio verificado o SMTP propio el envío
  // se entrega y la verificación por código queda activa.
  console.warn("[registro] No se pudo enviar el código de verificación:", delivery.error);
  await clearChallenge();
  await admin.auth.admin.updateUserById(created.user.id, { email_confirm: true });

  const supabase = await createSupabaseServerClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
  if (signInError) {
    redirect(`/acceder?error=${encodeURIComponent(signInError.message)}`);
  }
  await recordLogin(created.user.id, "registro");
  redirect("/app?bienvenida=1");
}

export async function verifyRegistrationAction(formData: FormData): Promise<void> {
  const { t } = await getT();
  const code = String(formData.get("code") ?? "");
  const verifyError = (message: string) =>
    `/registro/verificar?error=${encodeURIComponent(message)}`;

  if (code.replace(/\D/g, "").length !== 6) {
    redirect(verifyError(t("El código tiene 6 dígitos")));
  }

  const result = await checkChallengeCode(code);
  if (result.status === "expired") {
    redirect(`/registro?error=${encodeURIComponent(t("La verificación ha caducado. Entra de nuevo"))}`);
  }
  if (result.status === "locked") {
    redirect(
      `/registro?error=${encodeURIComponent(t("Demasiados intentos. Entra de nuevo para pedir otro código"))}`,
    );
  }
  if (result.status === "invalid") {
    redirect(verifyError(t("Código incorrecto. Te quedan {n} intentos", { n: result.remaining })));
  }

  const challenge = result.challenge;
  if (challenge.purpose !== "register") {
    redirect(`/acceder/codigo?error=${encodeURIComponent(t("El código tiene 6 dígitos"))}`);
  }

  if (isDemoMode()) {
    const db = await readDb();
    const user = db.users.find((item) => item.id === challenge.uid);
    if (!user) {
      redirect(`/registro?error=${encodeURIComponent(t("La cuenta ya no existe"))}`);
    }
    if (user.suspended) {
      redirect("/suspendido");
    }
    await recordLogin(user.id, "registro");
    await setDemoSession(user.id);
    redirect("/app?bienvenida=1");
  }

  const admin = createSupabaseAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("suspended")
    .eq("id", challenge.uid)
    .maybeSingle();
  if (!profile) {
    redirect(`/registro?error=${encodeURIComponent(t("La cuenta ya no existe"))}`);
  }
  if (profile.suspended) {
    redirect("/suspendido");
  }

  const { error } = await admin.auth.admin.updateUserById(challenge.uid, {
    email_confirm: true,
  });
  if (error) {
    redirect(`/registro?error=${encodeURIComponent(error.message)}`);
  }

  redirect(`/acceder?mensaje=verificado&email=${encodeURIComponent(challenge.email)}`);
}

export async function resendRegistrationAction(): Promise<void> {
  const { locale, t } = await getT();
  const challenge = await readChallenge();
  if (!challenge || challenge.purpose !== "register") {
    redirect(`/registro?error=${encodeURIComponent(t("La verificación ha caducado. Entra de nuevo"))}`);
  }

  const { code } = await issueChallenge({
    uid: challenge.uid,
    email: challenge.email,
    name: challenge.name,
    next: challenge.next,
    purpose: "register",
  });

  if (isDemoMode()) {
    await setDemoCode(code);
    redirect("/registro/verificar?ok=enviado");
  }

  const delivery = await deliverRegisterCode(challenge.email, challenge.name, code, locale);
  if (!delivery.delivered) {
    redirect(
      `/registro/verificar?error=${encodeURIComponent(t("No se pudo enviar el correo. Inténtalo de nuevo"))}`,
    );
  }
  redirect("/registro/verificar?ok=enviado");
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
  const { t } = await getT();
  const email = emailOf(formData.get("email"));
  if (!email) redirect(`/recuperar?error=${encodeURIComponent(t("Escribe tu correo"))}`);
  if (isDemoMode()) {
    redirect(`/recuperar?mensaje=${encodeURIComponent(t("En modo demo usa las cuentas de prueba"))}`);
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl()}/auth/callback?next=/app/ajustes`,
  });
  if (error) redirect(`/recuperar?error=${encodeURIComponent(error.message)}`);
  redirect(`/recuperar?mensaje=${encodeURIComponent(t("Te hemos enviado un enlace"))}`);
}
