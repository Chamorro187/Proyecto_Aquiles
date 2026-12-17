import "server-only";

export function googleEnabled(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim(),
  );
}

export function googleRedirectUri(origin: string): string {
  const configured = process.env.GOOGLE_REDIRECT_URI?.trim();
  return configured || `${origin.replace(/\/$/, "")}/api/auth/google/callback`;
}

export function googleAuthUrl(state: string, origin: string): string {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID?.trim() ?? "",
    redirect_uri: googleRedirectUri(origin),
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
    access_type: "online",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export type GoogleTokens = { idToken: string; accessToken: string | null };

export async function exchangeGoogleCode(
  code: string,
  origin: string,
): Promise<{ ok: true; tokens: GoogleTokens } | { ok: false; error: string }> {
  const body = new URLSearchParams({
    code,
    client_id: process.env.GOOGLE_CLIENT_ID?.trim() ?? "",
    client_secret: process.env.GOOGLE_CLIENT_SECRET?.trim() ?? "",
    redirect_uri: googleRedirectUri(origin),
    grant_type: "authorization_code",
  });

  try {
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      cache: "no-store",
    });
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 200);
      return { ok: false, error: `Google token ${response.status}: ${detail}` };
    }
    const data = (await response.json()) as {
      id_token?: string;
      access_token?: string;
    };
    if (!data.id_token) return { ok: false, error: "Google did not return an id_token" };
    return {
      ok: true,
      tokens: { idToken: data.id_token, accessToken: data.access_token ?? null },
    };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Network error" };
  }
}

export type GoogleProfile = {
  sub: string;
  email: string;
  name: string;
  picture: string | null;
};

/** Valida el id_token contra el endpoint de Google y comprueba emisor, audiencia y correo. */
export async function verifyGoogleIdToken(
  idToken: string,
): Promise<{ ok: true; profile: GoogleProfile } | { ok: false; error: string }> {
  try {
    const response = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`,
      { cache: "no-store" },
    );
    if (!response.ok) return { ok: false, error: "Invalid Google token" };

    const data = (await response.json()) as {
      aud?: string;
      iss?: string;
      exp?: string | number;
      sub?: string;
      email?: string;
      email_verified?: string | boolean;
      name?: string;
      picture?: string;
    };

    if (data.aud !== process.env.GOOGLE_CLIENT_ID?.trim()) {
      return { ok: false, error: "Google token audience mismatch" };
    }
    if (data.iss !== "accounts.google.com" && data.iss !== "https://accounts.google.com") {
      return { ok: false, error: "Google token issuer mismatch" };
    }
    const expiresAt = Number(data.exp);
    if (Number.isFinite(expiresAt) && expiresAt * 1000 < Date.now()) {
      return { ok: false, error: "Google token expired" };
    }
    const verified = data.email_verified === true || data.email_verified === "true";
    if (!verified || !data.email || !data.sub) {
      return { ok: false, error: "Google email is not verified" };
    }

    return {
      ok: true,
      profile: {
        sub: data.sub,
        email: data.email.toLowerCase(),
        name: data.name?.trim() || data.email.split("@")[0],
        picture: data.picture ?? null,
      },
    };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Network error" };
  }
}
