import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { isDemoMode } from "@/lib/env";
import { updateDb } from "@/lib/demo-store";
import { setDemoSession } from "@/lib/demo-session";
import { recordLogin } from "@/lib/activity";
import { exchangeGoogleCode, verifyGoogleIdToken } from "@/lib/google";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const fail = (message: string) => {
    const response = NextResponse.redirect(
      new URL(`/acceder?error=${encodeURIComponent(message)}`, origin),
    );
    response.cookies.delete("aq_google_state");
    return response;
  };

  if (request.nextUrl.searchParams.get("error")) {
    return fail("Has cancelado el acceso con Google");
  }

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const expected = request.cookies.get("aq_google_state")?.value;

  if (!code || !state) return fail("Google no ha devuelto el código de acceso");
  if (!expected || expected !== state) {
    return fail("La sesión de Google ha caducado. Inténtalo otra vez");
  }

  const exchanged = await exchangeGoogleCode(code, origin);
  if (!exchanged.ok) return fail("No se pudo validar la cuenta con Google");

  const verified = await verifyGoogleIdToken(exchanged.tokens.idToken);
  if (!verified.ok) return fail(verified.error);
  const profile = verified.profile;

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
      const response = NextResponse.redirect(new URL("/suspendido", origin));
      response.cookies.delete("aq_google_state");
      return response;
    }

    await recordLogin(user.id, "google");
    await setDemoSession(user.id);
    const response = NextResponse.redirect(new URL("/app?bienvenida=1", origin));
    response.cookies.delete("aq_google_state");
    return response;
  }

  const supabase = await createSupabaseServerClient();
  const { data: signedIn, error } = await supabase.auth.signInWithIdToken({
    provider: "google",
    token: exchanged.tokens.idToken,
  });
  if (error || !signedIn.user) return fail(`Google: ${error?.message ?? "No se pudo iniciar sesión"}`);

  const admin = createSupabaseAdminClient();
  const { data: account } = await admin
    .from("profiles")
    .select("suspended")
    .eq("id", signedIn.user.id)
    .maybeSingle();
  if (account?.suspended) {
    await supabase.auth.signOut();
    const response = NextResponse.redirect(new URL("/suspendido", origin));
    response.cookies.delete("aq_google_state");
    return response;
  }

  await recordLogin(signedIn.user.id, "google");
  const response = NextResponse.redirect(new URL("/app?bienvenida=1", origin));
  response.cookies.delete("aq_google_state");
  return response;
}
