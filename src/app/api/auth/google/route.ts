import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { googleAuthUrl, googleEnabled } from "@/lib/google";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;

  if (!googleEnabled()) {
    return NextResponse.redirect(
      new URL(
        "/acceder?error=Google%20no%20est%C3%A1%20configurado%20todav%C3%ADa",
        origin,
      ),
    );
  }

  const state = randomBytes(16).toString("hex");
  const response = NextResponse.redirect(googleAuthUrl(state, origin));
  response.cookies.set("aq_google_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });
  return response;
}
