import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const CHALLENGE_COOKIE = "aq_2fa";
const DEMO_COOKIE = "aq_2fa_demo";
const MAX_AGE = 60 * 10;
const MAX_ATTEMPTS = 5;

export type TwoFactorPurpose = "login" | "register";

export type TwoFactorChallenge = {
  uid: string;
  email: string;
  name: string;
  next: string;
  codeHash: string;
  exp: number;
  attempts: number;
  /** login = segundo factor; register = verificación del correo al crear la cuenta. */
  purpose?: TwoFactorPurpose;
  /** Token de refresco de Supabase para abrir la sesión cuando se confirma el código. */
  refreshToken?: string;
};

export type ChallengeInput = {
  uid: string;
  email: string;
  name: string;
  next: string;
  purpose?: TwoFactorPurpose;
  refreshToken?: string;
};

function secret(): string {
  return (
    process.env.TWO_FACTOR_SECRET ??
    process.env.DEMO_COOKIE_SECRET ??
    "aquiles-2fa-local-secret"
  );
}

function hash(uid: string, code: string): string {
  return createHmac("sha256", secret()).update(`${uid}:${code}`).digest("base64url");
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(`challenge:${payload}`).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

function encode(challenge: TwoFactorChallenge): string {
  const payload = Buffer.from(JSON.stringify(challenge)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function decode(value: string | undefined): TwoFactorChallenge | null {
  if (!value) return null;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return null;
  if (!safeEqual(signature, sign(payload))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (
      typeof parsed?.uid !== "string" ||
      typeof parsed?.email !== "string" ||
      typeof parsed?.name !== "string" ||
      typeof parsed?.next !== "string" ||
      typeof parsed?.codeHash !== "string" ||
      typeof parsed?.exp !== "number" ||
      typeof parsed?.attempts !== "number" ||
      (parsed?.purpose !== undefined && parsed.purpose !== "login" && parsed.purpose !== "register") ||
      (parsed?.refreshToken !== undefined && typeof parsed?.refreshToken !== "string")
    ) {
      return null;
    }
    return parsed as TwoFactorChallenge;
  } catch {
    return null;
  }
}

function baseCookie() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };
}

async function save(challenge: TwoFactorChallenge): Promise<void> {
  const store = await cookies();
  store.set(CHALLENGE_COOKIE, encode(challenge), { ...baseCookie(), maxAge: MAX_AGE });
}

/** Genera un código nuevo, lo guarda hasheado en cookie firmada y lo devuelve para enviarlo. */
export async function issueChallenge(input: ChallengeInput): Promise<{ code: string }> {
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const challenge: TwoFactorChallenge = {
    uid: input.uid,
    email: input.email,
    name: input.name,
    next: input.next,
    codeHash: hash(input.uid, code),
    exp: Date.now() + MAX_AGE * 1000,
    attempts: 0,
    purpose: input.purpose ?? "login",
    ...(input.refreshToken ? { refreshToken: input.refreshToken } : {}),
  };
  await save(challenge);
  return { code };
}

export async function readChallenge(): Promise<TwoFactorChallenge | null> {
  const store = await cookies();
  const challenge = decode(store.get(CHALLENGE_COOKIE)?.value);
  if (!challenge) return null;
  if (challenge.exp <= Date.now()) return null;
  return challenge;
}

export async function clearChallenge(): Promise<void> {
  const store = await cookies();
  store.delete(CHALLENGE_COOKIE);
  store.delete(DEMO_COOKIE);
}

export async function setDemoCode(code: string | null): Promise<void> {
  const store = await cookies();
  if (!code) {
    store.delete(DEMO_COOKIE);
    return;
  }
  store.set(DEMO_COOKIE, code, { ...baseCookie(), maxAge: MAX_AGE });
}

export async function getDemoCode(): Promise<string | null> {
  const store = await cookies();
  return store.get(DEMO_COOKIE)?.value ?? null;
}

export type VerifyResult =
  | { status: "ok"; challenge: TwoFactorChallenge }
  | { status: "invalid"; remaining: number }
  | { status: "expired" }
  | { status: "locked" };

export async function checkChallengeCode(rawCode: string): Promise<VerifyResult> {
  const store = await cookies();
  const challenge = decode(store.get(CHALLENGE_COOKIE)?.value);
  if (!challenge) return { status: "expired" };
  if (challenge.exp <= Date.now()) {
    await clearChallenge();
    return { status: "expired" };
  }
  if (challenge.attempts >= MAX_ATTEMPTS) {
    await clearChallenge();
    return { status: "locked" };
  }

  const code = rawCode.replace(/\D/g, "");
  const ok = code.length === 6 && safeEqual(hash(challenge.uid, code), challenge.codeHash);
  if (!ok) {
    const attempts = challenge.attempts + 1;
    if (attempts >= MAX_ATTEMPTS) {
      await clearChallenge();
      return { status: "locked" };
    }
    await save({ ...challenge, attempts });
    return { status: "invalid", remaining: MAX_ATTEMPTS - attempts };
  }

  await clearChallenge();
  return { status: "ok", challenge };
}
