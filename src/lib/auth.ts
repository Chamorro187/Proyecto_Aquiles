import "server-only";
import { redirect } from "next/navigation";
import { isDemoMode } from "./env";
import { readDb } from "./demo-store";
import { getDemoSessionId } from "./demo-session";
import { touchPresence } from "./activity";
import { createSupabaseServerClient } from "./supabase/server";
import type { Profile } from "./types";

type SupabaseProfileRow = {
  id: string;
  email: string | null;
  full_name: string | null;
  role: "player" | "trainer" | "admin";
  avatar_url: string | null;
  height_cm: number | null;
  level: "Principiante" | "Intermedio" | "Avanzado";
  goal: string | null;
  pro_until: string | null;
  suspended: boolean;
  created_at: string;
};

export function mapProfile(row: SupabaseProfileRow): Profile {
  return {
    id: row.id,
    email: row.email ?? "",
    fullName: row.full_name ?? row.email?.split("@")[0] ?? "Atleta",
    role: row.role,
    avatarUrl: row.avatar_url,
    heightCm: row.height_cm,
    level: row.level,
    goal: row.goal,
    proUntil: row.pro_until,
    suspended: row.suspended,
    createdAt: row.created_at,
  };
}

export async function getCurrentUser(): Promise<Profile | null> {
  if (isDemoMode()) {
    const id = await getDemoSessionId();
    if (!id) return null;
    const db = await readDb();
    const user = db.users.find((item) => item.id === id);
    if (!user) return null;
    await touchPresence(user.id, user.lastSeenAt);
    const { password: _password, ...profile } = user;
    return profile;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (data) return mapProfile(data as SupabaseProfileRow);

  return {
    id: user.id,
    email: user.email ?? "",
    fullName:
      (user.user_metadata?.full_name as string | undefined) ??
      user.email?.split("@")[0] ??
      "Atleta",
    role: "player",
    avatarUrl: null,
    heightCm: null,
    level: "Principiante",
    goal: null,
    proUntil: null,
    suspended: false,
    createdAt: user.created_at,
  };
}

export async function requireUser(nextPath?: string): Promise<Profile> {
  const user = await getCurrentUser();
  if (!user) {
    const next = nextPath ? `?next=${encodeURIComponent(nextPath)}` : "";
    redirect(`/acceder${next}`);
  }
  if (user.suspended) {
    redirect("/suspendido");
  }
  return user;
}

export async function requireAdmin(): Promise<Profile> {
  const user = await requireUser("/app/admin");
  if (user.role !== "admin") {
    redirect("/app");
  }
  return user;
}

export function isPro(profile: Profile | null): boolean {
  if (!profile) return false;
  if (profile.role === "admin") return true;
  return Boolean(profile.proUntil && new Date(profile.proUntil).getTime() > Date.now());
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}
