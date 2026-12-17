import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { isDemoMode } from "@/lib/env";
import { googleAuthUrl, googleEnabled } from "@/lib/google";
import { safeNextPath } from "@/lib/safe-next";

export const dynamic = "force-dynamic";

function setCookie(target: NextResponse, name: string, value: string, secure: boolean) {
  target.cookies.set(name, value, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 600,
  });
}

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const secure = origin.startsWith("https://");
  const next = safeNextPath(request.nextUrl.searchParams.get("next"), "/app");

  // En demo no hay cliente OAuth: se simula una cuenta de Google local.
  if (isDemoMode()) {
    const response = NextResponse.redirect(new URL("/api/auth/google/callback?demo=1", origin));
    setCookie(response, "aq_google_next", next, secure);
    response.headers.set("Cache-Control", "no-store");
    return response;
  }

  if (!googleEnabled()) {
    const url = new URL("/acceder", origin);
    url.searchParams.set("error", "google_no_configurado");
    if (next !== "/app") url.searchParams.set("next", next);
    return NextResponse.redirect(url);
  }

  const state = randomBytes(16).toString("hex");
  const response = NextResponse.redirect(googleAuthUrl(state, origin));
  setCookie(response, "aq_google_state", state, secure);
  setCookie(response, "aq_google_next", next, secure);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
