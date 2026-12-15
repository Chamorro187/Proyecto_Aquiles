import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "aq_demo_session";
const MAX_AGE = 60 * 60 * 24 * 30;

function secret(): string {
  return process.env.DEMO_COOKIE_SECRET ?? "aquiles-demo-local-secret";
}

function sign(id: string): string {
  return createHmac("sha256", secret()).update(id).digest("hex").slice(0, 40);
}

function verify(value: string): string | null {
  const [id, signature] = value.split(".");
  if (!id || !signature) return null;
  const expected = sign(id);
  if (signature.length !== expected.length) return null;
  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  return id;
}

export async function setDemoSession(userId: string): Promise<void> {
  const store = await cookies();
  const value = `${userId}.${sign(userId)}`;
  store.set(COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function getDemoSessionId(): Promise<string | null> {
  const store = await cookies();
  const raw = store.get(COOKIE)?.value;
  if (!raw) return null;
  return verify(raw);
}

export async function clearDemoSession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE);
}
