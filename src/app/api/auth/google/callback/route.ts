import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { isDemoMode } from "@/lib/env";
import { updateDb } from "@/lib/demo-store";
import { setDemoSession } from "@/lib/demo-session";
import { recordLogin } from "@/lib/activity";
import {
  exchangeGoogleCode,
  googleEnabled,
  verifyGoogleIdToken,
  type GoogleProfile,
} from "@/lib/google";
import { safeNextPath } from "@/lib/safe-next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const DEMO_GOOGLE_PROFILE: GoogleProfile = {
  sub: "demo-google",
  email: "google.demo@aquiles.app",
  name: "Cuenta Google (demo)",
  picture: null,
};

function clearGoogleCookies(response: NextResponse) {
  response.cookies.delete("aq_google_state");
  response.cookies.delete("aq_google_next");
  response.headers.set("Cache-Control", "no-store");
  return response;
}

type AccountRow = {
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  suspended: boolean;
  role: "player" | "trainer" | "admin" | null;
};

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const params = request.nextUrl.searchParams;
  const next = safeNextPath(request.cookies.get("aq_google_next")?.value, "/app");
  const wantsTrainer = next.startsWith("/app/entrenador");
  const trainerMismatch = () =>
    clearGoogleCookies(
      NextResponse.redirect(new URL("/acceder?error=cuenta_no_entrenador&rol=entrenador", origin)),
    );
  const fail = (code: string) => {
    const url = new URL("/acceder", origin);
    url.searchParams.set("error", code);
    if (next !== "/app") url.searchParams.set("next", next);
    return clearGoogleCookies(NextResponse.redirect(url));
  };

  let profile: GoogleProfile;
  let idToken: string | null = null;

  if (isDemoMode() && params.get("demo") === "1") {
    profile = DEMO_GOOGLE_PROFILE;
  } else {
    if (!googleEnabled()) return fail("google_no_configurado");

    const oauthError = params.get("error");
    if (oauthError) {
      console.error("[google] autorización rechazada:", oauthError);
      return fail(oauthError === "access_denied" ? "google_cancelado" : "google_error");
    }

    const code = params.get("code");
    const state = params.get("state");
    const expected = request.cookies.get("aq_google_state")?.value;

    if (!code || !state) return fail("google_sin_codigo");
    if (!expected || expected !== state) return fail("google_estado");

    const exchanged = await exchangeGoogleCode(code, origin);
    if (!exchanged.ok) {
      console.error("[google] intercambio de código:", exchanged.error);
      return fail("google_cambio");
    }

    const verified = await verifyGoogleIdToken(exchanged.tokens.idToken);
    if (!verified.ok) {
      console.error("[google] verificación del id_token:", verified.error);
      return fail("google_token");
    }
    profile = verified.profile;
    idToken = exchanged.tokens.idToken;
  }

  if (isDemoMode()) {
    let suspended = false;
    const user = await updateDb((db) => {
      let found = db.users.find((item) => item.email.toLowerCase() === profile.email);
      if (!found) {
        found = {
          id: randomUUID(),
          email: profile.email,
          fullName: profile.name,
          role: "player",
          avatarUrl: profile.picture,
          heightCm: null,
          level: "Principiante",
          goal: "Mejorar mi salto",
          proUntil: null,
          suspended: false,
          twoFactorEnabled: false,
          createdAt: new Date().toISOString(),
          password: "",
        };
        db.users.push(found);
      } else if (!found.avatarUrl && profile.picture) {
        found.avatarUrl = profile.picture;
      }
      suspended = found.suspended;
      return { ...found };
    });

    if (suspended) {
      return clearGoogleCookies(NextResponse.redirect(new URL("/suspendido", origin)));
    }
    if (wantsTrainer && user.role !== "trainer" && user.role !== "admin") {
      return trainerMismatch();
    }

    try {
      await recordLogin(user.id, "google");
    } catch (error) {
      console.error("[google] recordLogin (demo):", error);
    }
    await setDemoSession(user.id);
    return clearGoogleCookies(NextResponse.redirect(new URL(next, origin)));
  }

  if (!idToken) return fail("google_token");

  const supabase = await createSupabaseServerClient();
  const { data: signedIn, error } = await supabase.auth.signInWithIdToken({
    provider: "google",
    token: idToken,
  });
  if (error || !signedIn.user) {
    console.error("[google] signInWithIdToken:", error?.message ?? "sin usuario");
    const conflict = /already|exists|registered|identity/i.test(error?.message ?? "");
    return fail(conflict ? "google_cuenta_existente" : "google_sesion");
  }

  const userId = signedIn.user.id;
  const admin = createSupabaseAdminClient();
  const { data: accountRaw, error: accountError } = await admin
    .from("profiles")
    .select("email, full_name, avatar_url, suspended, role")
    .eq("id", userId)
    .maybeSingle();
  if (accountError) console.error("[google] lectura del perfil:", accountError.message);
  const account = accountRaw as AccountRow | null;

  if (!account) {
    // El trigger handle_new_user suele crear el perfil; esto cubre el caso de que falte.
    const { error: createError } = await admin.from("profiles").upsert(
      {
        id: userId,
        email: profile.email,
        full_name: profile.name,
        avatar_url: profile.picture,
      },
      { onConflict: "id", ignoreDuplicates: true },
    );
    if (createError) console.error("[google] creación del perfil:", createError.message);
  } else {
    const patch: { email?: string; full_name?: string; avatar_url?: string } = {};
    if (!account.email) patch.email = profile.email;
    if (!account.full_name) patch.full_name = profile.name;
    if (!account.avatar_url && profile.picture) patch.avatar_url = profile.picture;
    if (Object.keys(patch).length > 0) {
      const { error: updateError } = await admin.from("profiles").update(patch).eq("id", userId);
      if (updateError) console.error("[google] actualización del perfil:", updateError.message);
    }
  }

  if (account?.suspended) {
    await supabase.auth.signOut();
    return clearGoogleCookies(NextResponse.redirect(new URL("/suspendido", origin)));
  }

  const accountRole = account?.role ?? "player";
  if (wantsTrainer && accountRole !== "trainer" && accountRole !== "admin") {
    await supabase.auth.signOut();
    return trainerMismatch();
  }

  try {
    await recordLogin(userId, "google");
  } catch (loginError) {
    console.error("[google] recordLogin:", loginError);
  }
  return clearGoogleCookies(NextResponse.redirect(new URL(next, origin)));
}
