import "server-only";
import { randomUUID } from "node:crypto";
import { updateDb } from "./demo-store";
import { isDemoMode } from "./env";
import { createSupabaseAdminClient } from "./supabase/admin";
import type { LoginMethod } from "./types";

const MAX_EVENTS = 300;

/** Registra un acceso correcto y actualiza la presencia del usuario. */
export async function recordLogin(userId: string, method: LoginMethod): Promise<void> {
  if (!isDemoMode()) {
    const admin = createSupabaseAdminClient();
    const { error } = await admin.rpc("record_login", { p_user: userId, p_method: method });
    if (error) throw new Error(error.message);
    return;
  }
  await updateDb((db) => {
    const user = db.users.find((item) => item.id === userId);
    if (!user) return;
    const at = new Date().toISOString();
    user.lastLoginAt = at;
    user.lastSeenAt = at;
    user.lastAuthMethod = method;
    user.loginCount = (user.loginCount ?? 0) + 1;
    db.loginEvents ??= [];
    db.loginEvents.unshift({
      id: randomUUID(),
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      method,
      at,
    });
    if (db.loginEvents.length > MAX_EVENTS) db.loginEvents.length = MAX_EVENTS;
  });
}

/** Marca presencia sin escribir en disco más de una vez por minuto y usuario. */
export async function touchPresence(
  userId: string,
  lastSeenAt: string | null | undefined,
): Promise<void> {
  const last = lastSeenAt ? new Date(lastSeenAt).getTime() : 0;
  if (Date.now() - last < 60_000) return;
  if (!isDemoMode()) {
    try {
      const admin = createSupabaseAdminClient();
      const { error } = await admin.rpc("touch_presence", { p_user: userId });
      if (error) console.error("touch_presence:", error.message);
    } catch (error) {
      console.error("touch_presence:", error instanceof Error ? error.message : error);
    }
    return;
  }
  await updateDb((db) => {
    const user = db.users.find((item) => item.id === userId);
    if (user) user.lastSeenAt = new Date().toISOString();
  });
}
