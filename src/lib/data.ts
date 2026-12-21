import "server-only";
import { randomUUID } from "node:crypto";
import { isDemoMode } from "./env";
import { readDb, updateDb } from "./demo-store";
import { createSupabaseServerClient } from "./supabase/server";
import { createSupabaseAdminClient } from "./supabase/admin";
import { isPro } from "./auth";
import { enrichAnalysis } from "./ai";
import { getLocale } from "./i18n";
import type {
  AIAnalysis,
  AIQuota,
  AdminStats,
  Booking,
  BookingStatus,
  DashboardData,
  JumpModality,
  JumpSession,
  Lesson,
  Level,
  LoginEvent,
  Order,
  Plan,
  Profile,
  Review,
  ReviewStatus,
  Role,
  Trainer,
} from "./types";

export function monthKey(date = new Date()): string {
  return date.toISOString().slice(0, 7);
}

const CHECK_ORDER: BookingStatus[] = ["pending", "paid", "completed", "cancelled", "refunded"];

/* ------------------------------------------------------------------ */
/* Mapeadores                                                          */
/* ------------------------------------------------------------------ */

function mapTrainer(row: Record<string, any>): Trainer {
  return {
    id: row.id,
    userId: row.user_id,
    displayName: row.display_name,
    federation: row.federation,
    certificationId: row.certification_id,
    verified: row.verified,
    specialties: row.specialties ?? [],
    languages: row.languages ?? [],
    level: row.level,
    priceCents: row.price_cents,
    currency: row.currency,
    bio: row.bio,
    availability: row.availability ?? [],
    rating: Number(row.rating ?? 0),
    ratingCount: row.rating_count ?? 0,
    sessionsCount: row.sessions_count ?? 0,
    active: row.active,
    createdAt: row.created_at,
  };
}

function mapJump(row: Record<string, any>): JumpSession {
  return {
    id: row.id,
    userId: row.user_id,
    modality: row.modality,
    heightCm: Number(row.height_cm),
    flightTimeMs: row.flight_time_ms,
    source: row.source,
    videoPath: row.video_path,
    notes: row.notes,
    measuredAt: row.measured_at,
    createdAt: row.created_at,
  };
}

function mapBooking(row: Record<string, any>): Booking & { trainer?: Trainer } {
  return {
    id: row.id,
    playerId: row.player_id,
    trainerId: row.trainer_id,
    playerName: row.player_name ?? undefined,
    trainerName: row.trainer_name ?? row.trainers?.display_name ?? undefined,
    status: row.status,
    amountCents: row.amount_cents,
    currency: row.currency,
    scheduledAt: row.scheduled_at,
    playerNotes: row.player_notes,
    stripeSessionId: row.stripe_session_id,
    createdAt: row.created_at,
    trainer: row.trainers ? mapTrainer(row.trainers) : undefined,
  };
}

function mapReview(row: Record<string, any>): Review {
  return {
    id: row.id,
    bookingId: row.booking_id,
    playerId: row.player_id,
    playerName: row.player_name ?? "Atleta",
    trainerId: row.trainer_id,
    rating: row.rating,
    comment: row.comment,
    status: row.status,
    createdAt: row.created_at,
  };
}

function mapOrder(row: Record<string, any>): Order {
  return {
    id: row.id,
    userId: row.user_id,
    userName: row.user_name ?? undefined,
    kind: row.kind,
    bookingId: row.booking_id,
    amountCents: row.amount_cents,
    currency: row.currency,
    status: row.status,
    stripeSessionId: row.stripe_session_id,
    stripePaymentIntent: row.stripe_payment_intent ?? null,
    createdAt: row.created_at,
  };
}

function mapLesson(row: Record<string, any>): Lesson {
  return {
    slug: row.slug,
    title: row.title,
    level: row.level,
    category: row.category,
    minutes: row.minutes,
    summary: row.summary,
    content: row.content ?? [],
    drills: row.drills ?? [],
    published: row.published,
    position: row.position,
  };
}

function mapPlan(row: Record<string, any>): Plan {
  return {
    slug: row.slug,
    title: row.title,
    weeks: row.weeks,
    level: row.level,
    goal: row.goal,
    summary: row.summary,
    weeksData: row.weeks_data ?? [],
    published: row.published,
  };
}

function nameOf(dbUsers: Profile[], id: string): string {
  return dbUsers.find((user) => user.id === id)?.fullName ?? "Atleta";
}

/* ------------------------------------------------------------------ */
/* Catálogo público                                                   */
/* ------------------------------------------------------------------ */

export async function listTrainers(options?: { includeUnverified?: boolean }): Promise<Trainer[]> {
  if (isDemoMode()) {
    const db = await readDb();
    return db.trainers
      .filter((t) => t.active && (options?.includeUnverified || t.verified))
      .sort((a, b) => b.rating - a.rating || b.ratingCount - a.ratingCount);
  }
  const supabase = await createSupabaseServerClient();
  let query = supabase.from("trainers").select("*").eq("active", true);
  if (!options?.includeUnverified) query = query.eq("verified", true);
  const { data, error } = await query.order("rating", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapTrainer);
}

export async function getTrainer(id: string): Promise<Trainer | null> {
  if (isDemoMode()) {
    const db = await readDb();
    return db.trainers.find((t) => t.id === id) ?? null;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("trainers").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapTrainer(data) : null;
}

export async function getTrainerByUserId(userId: string): Promise<Trainer | null> {
  if (isDemoMode()) {
    const db = await readDb();
    return db.trainers.find((t) => t.userId === userId) ?? null;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("trainers").select("*").eq("user_id", userId).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapTrainer(data) : null;
}

export type NewTrainerInput = {
  userId: string;
  displayName: string;
  federation: string;
  certificationId: string;
  specialties: string[];
  languages: string[];
  level: Trainer["level"];
  priceCents: number;
  bio: string;
  certificationPath?: string | null;
  certificationFileName?: string | null;
};

/** Crea el perfil profesional pendiente de verificación. No toca el rol: lo hace quien llama. */
export async function createTrainerProfile(input: NewTrainerInput): Promise<Trainer> {
  const id = randomUUID();
  const clean = {
    displayName: input.displayName.trim().slice(0, 120),
    federation: input.federation.trim().slice(0, 160),
    certificationId: input.certificationId.trim().slice(0, 60),
    specialties: input.specialties.map((s) => s.trim()).filter(Boolean).slice(0, 8),
    languages: input.languages.map((s) => s.trim()).filter(Boolean).slice(0, 8),
    level: input.level,
    priceCents: Math.max(1000, Math.min(50_000, Math.round(input.priceCents))),
    bio: input.bio.trim().slice(0, 1200),
  };

  if (isDemoMode()) {
    return updateDb((db) => {
      if (db.trainers.some((t) => t.userId === input.userId)) {
        throw new Error("Ya existe un perfil de entrenador para esta cuenta.");
      }
      const trainer: Trainer = {
        id,
        userId: input.userId,
        displayName: clean.displayName,
        federation: clean.federation,
        certificationId: clean.certificationId,
        verified: false,
        specialties: clean.specialties,
        languages: clean.languages,
        level: clean.level,
        priceCents: clean.priceCents,
        currency: "EUR",
        bio: clean.bio,
        availability: [],
        rating: 0,
        ratingCount: 0,
        sessionsCount: 0,
        active: true,
        createdAt: new Date().toISOString(),
        certificationPath: input.certificationPath ?? null,
        certificationFileName: input.certificationFileName ?? null,
      };
      db.trainers.push(trainer);
      return trainer;
    });
  }

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("trainers")
    .insert({
      id,
      user_id: input.userId,
      display_name: clean.displayName,
      federation: clean.federation,
      certification_id: clean.certificationId,
      verified: false,
      specialties: clean.specialties,
      languages: clean.languages,
      level: clean.level,
      price_cents: clean.priceCents,
      currency: "EUR",
      bio: clean.bio,
      availability: [],
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapTrainer(data);
}

/** Elimina un perfil de entrenador recién creado si el alta no se pudo completar. */
export async function deleteTrainerProfile(id: string): Promise<void> {
  if (isDemoMode()) {
    await updateDb((db) => {
      db.trainers = db.trainers.filter((trainer) => trainer.id !== id);
    });
    return;
  }
  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("trainers").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function listTrainerReviews(trainerId: string): Promise<Review[]> {
  if (isDemoMode()) {
    const db = await readDb();
    return db.reviews
      .filter((r) => r.trainerId === trainerId && r.status === "published")
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("trainer_id", trainerId)
    .eq("status", "published")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapReview);
}

export async function listLessons(): Promise<Lesson[]> {
  if (isDemoMode()) {
    const db = await readDb();
    return db.lessons.filter((l) => l.published).sort((a, b) => a.position - b.position);
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("lessons")
    .select("*")
    .eq("published", true)
    .order("position");
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapLesson);
}

export async function getLesson(slug: string): Promise<Lesson | null> {
  if (isDemoMode()) {
    const db = await readDb();
    return db.lessons.find((l) => l.slug === slug && l.published) ?? null;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("lessons").select("*").eq("slug", slug).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapLesson(data) : null;
}

export async function listPlans(): Promise<Plan[]> {
  if (isDemoMode()) {
    const db = await readDb();
    return db.plans.filter((p) => p.published);
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("plans").select("*").eq("published", true);
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapPlan);
}

export async function getPlan(slug: string): Promise<Plan | null> {
  if (isDemoMode()) {
    const db = await readDb();
    return db.plans.find((p) => p.slug === slug && p.published) ?? null;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("plans").select("*").eq("slug", slug).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapPlan(data) : null;
}

export async function getPublicStats(): Promise<{ jumps: number; trainers: number; rating: number }> {
  if (isDemoMode()) {
    const db = await readDb();
    const trainers = db.trainers.filter((t) => t.verified && t.active);
    const rating = trainers.length
      ? trainers.reduce((sum, t) => sum + t.rating, 0) / trainers.length
      : 0;
    return { jumps: db.jumps.length + 1240, trainers: trainers.length, rating };
  }
  const trainers = await listTrainers();
  return {
    jumps: 1248,
    trainers: trainers.length,
    rating: trainers.length
      ? trainers.reduce((sum, t) => sum + t.rating, 0) / trainers.length
      : 0,
  };
}

/* ------------------------------------------------------------------ */
/* Saltos                                                             */
/* ------------------------------------------------------------------ */

export async function listUserJumps(userId: string): Promise<JumpSession[]> {
  if (isDemoMode()) {
    const db = await readDb();
    return db.jumps
      .filter((j) => j.userId === userId)
      .sort((a, b) => b.measuredAt.localeCompare(a.measuredAt));
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("jump_sessions")
    .select("*")
    .eq("user_id", userId)
    .order("measured_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapJump);
}

export async function getJump(
  id: string,
  user: { id: string; role: Role },
): Promise<JumpSession | null> {
  if (isDemoMode()) {
    const db = await readDb();
    const jump = db.jumps.find((j) => j.id === id);
    if (!jump) return null;
    if (user.role !== "admin" && jump.userId !== user.id) return null;
    return jump;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("jump_sessions").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapJump(data) : null;
}

export type NewJumpInput = {
  modality: JumpModality;
  heightCm: number;
  flightTimeMs: number | null;
  source: "video" | "manual";
  videoPath: string | null;
  notes: string | null;
  measuredAt?: string;
};

export async function createJump(userId: string, input: NewJumpInput): Promise<JumpSession> {
  const id = randomUUID();
  const measuredAt = input.measuredAt ?? new Date().toISOString();
  if (isDemoMode()) {
    return updateDb((db) => {
      const jump: JumpSession = {
        id,
        userId,
        modality: input.modality,
        heightCm: input.heightCm,
        flightTimeMs: input.flightTimeMs,
        source: input.source,
        videoPath: input.videoPath,
        notes: input.notes,
        measuredAt,
        createdAt: new Date().toISOString(),
      };
      db.jumps.push(jump);
      return jump;
    });
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("jump_sessions")
    .insert({
      id,
      user_id: userId,
      modality: input.modality,
      height_cm: input.heightCm,
      flight_time_ms: input.flightTimeMs,
      source: input.source,
      video_path: input.videoPath,
      notes: input.notes,
      measured_at: measuredAt,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapJump(data);
}

export async function deleteJump(id: string, userId: string): Promise<void> {
  if (isDemoMode()) {
    await updateDb((db) => {
      db.jumps = db.jumps.filter((j) => !(j.id === id && j.userId === userId));
      db.analyses = db.analyses.filter((a) => a.sessionId !== id);
    });
    return;
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("jump_sessions").delete().eq("id", id).eq("user_id", userId);
  if (error) throw new Error(error.message);
}

export async function getJumpVideoUrl(videoPath: string | null): Promise<string | null> {
  if (!videoPath || isDemoMode()) return null;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.storage.from("jumps").createSignedUrl(videoPath, 60 * 30);
  if (error) return null;
  return data.signedUrl;
}

export async function getAnalysis(sessionId: string): Promise<AIAnalysis | null> {
  if (isDemoMode()) {
    const db = await readDb();
    return db.analyses.find((a) => a.sessionId === sessionId) ?? null;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("ai_analyses")
    .select("*")
    .eq("session_id", sessionId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  return {
    id: data.id,
    sessionId: data.session_id,
    userId: data.user_id,
    status: data.status,
    score: data.score,
    summary: data.summary,
    findings: data.findings ?? [],
    recommendations: data.recommendations ?? [],
    references: data.references ?? [],
    engine: data.engine,
    createdAt: data.created_at,
  };
}

export async function saveAnalysis(analysis: AIAnalysis): Promise<void> {
  if (isDemoMode()) {
    await updateDb((db) => {
      db.analyses = db.analyses.filter((a) => a.sessionId !== analysis.sessionId);
      db.analyses.push(analysis);
    });
    return;
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("ai_analyses").upsert(
    {
      id: analysis.id,
      session_id: analysis.sessionId,
      user_id: analysis.userId,
      status: analysis.status,
      score: analysis.score,
      summary: analysis.summary,
      findings: analysis.findings,
      recommendations: analysis.recommendations,
      references: analysis.references,
      engine: analysis.engine,
    },
    { onConflict: "session_id" },
  );
  if (error) throw new Error(error.message);
}

export async function getAIQuota(user: Profile): Promise<AIQuota> {
  const pro = isPro(user);
  if (isDemoMode()) {
    const db = await readDb();
    const row = db.aiUsage.find((u) => u.userId === user.id && u.monthKey === monthKey());
    const used = row?.used ?? 0;
    const limit = pro ? 9999 : 3;
    return { used, limit, remaining: Math.max(0, limit - used), pro };
  }
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("ai_usage")
    .select("used")
    .eq("user_id", user.id)
    .eq("month_key", monthKey())
    .maybeSingle();
  const used = data?.used ?? 0;
  const limit = pro ? 9999 : 3;
  return { used, limit, remaining: Math.max(0, limit - used), pro };
}

export async function consumeAIQuota(user: Profile): Promise<{ allowed: boolean; quota: AIQuota }> {
  const current = await getAIQuota(user);
  if (current.remaining <= 0 && !current.pro) {
    return { allowed: false, quota: current };
  }
  if (isDemoMode()) {
    const next = await updateDb((db) => {
      const row = db.aiUsage.find((u) => u.userId === user.id && u.monthKey === monthKey());
      if (row) row.used += 1;
      else db.aiUsage.push({ userId: user.id, monthKey: monthKey(), used: 1 });
      const used = row?.used ?? 1;
      const limit = current.pro ? 9999 : 3;
      return { used, limit, remaining: Math.max(0, limit - used), pro: current.pro };
    });
    return { allowed: true, quota: next };
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("consume_ai_quota");
  if (error) throw new Error(error.message);
  const payload = data as { allowed: boolean; used: number; limit: number; remaining: number; pro: boolean };
  return {
    allowed: payload.allowed,
    quota: {
      used: payload.used,
      limit: payload.limit,
      remaining: payload.remaining,
      pro: payload.pro,
    },
  };
}

export async function analyzeJump(user: Profile, jump: JumpSession): Promise<AIAnalysis> {
  const existing = await getAnalysis(jump.id);
  if (existing) return existing;
  const { allowed, quota } = await consumeAIQuota(user);
  if (!allowed) {
    throw new Error("Has agotado los análisis de este mes. Pro desbloquea análisis ilimitados.");
  }
  const history = await listUserJumps(user.id);
  const previous = history.filter((item) => item.id !== jump.id);
  const locale = await getLocale();
  const analysis = await enrichAnalysis(jump, user, quota, previous, locale);
  await saveAnalysis(analysis);
  return analysis;
}

export async function getDashboard(user: Profile): Promise<DashboardData> {
  const [sessions, bookings, quota] = await Promise.all([
    listUserJumps(user.id),
    listUserBookings(user),
    getAIQuota(user),
  ]);
  const latest = sessions[0] ?? null;
  const analysis = latest ? await getAnalysis(latest.id) : null;
  return {
    profile: user,
    sessions,
    latest,
    analysis,
    bookings: bookings.filter((b) => b.status === "paid" || b.status === "pending").slice(0, 3),
    quota,
    pro: isPro(user),
  };
}

/* ------------------------------------------------------------------ */
/* Reservas, reseñas, pedidos                                         */
/* ------------------------------------------------------------------ */

export async function listUserBookings(
  user: Profile,
): Promise<(Booking & { trainer?: Trainer })[]> {
  if (isDemoMode()) {
    const db = await readDb();
    const trainer = db.trainers.find((t) => t.userId === user.id);
    const own = db.bookings.filter(
      (b) => b.playerId === user.id || (trainer ? b.trainerId === trainer.id : false),
    );
    return own
      .map((b) => ({
        ...b,
        playerName: b.playerName ?? nameOf(db.users, b.playerId),
        trainerName: b.trainerName ?? nameOf(db.users, db.trainers.find((t) => t.id === b.trainerId)?.userId ?? ""),
        trainer: db.trainers.find((t) => t.id === b.trainerId),
      }))
      .sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt));
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("bookings")
    .select("*, trainers:trainer_id(*)")
    .order("scheduled_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapBooking);
}

export async function getBooking(id: string): Promise<Booking | null> {
  if (isDemoMode()) {
    const db = await readDb();
    return db.bookings.find((b) => b.id === id) ?? null;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("bookings").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapBooking(data) : null;
}

export async function createBooking(
  user: Profile,
  trainer: Trainer,
  scheduledAt: string,
  notes: string,
): Promise<Booking> {
  const id = randomUUID();
  if (isDemoMode()) {
    return updateDb((db) => {
      const booking: Booking = {
        id,
        playerId: user.id,
        trainerId: trainer.id,
        playerName: user.fullName,
        trainerName: trainer.displayName,
        status: "pending",
        amountCents: trainer.priceCents,
        currency: trainer.currency,
        scheduledAt,
        playerNotes: notes || null,
        stripeSessionId: null,
        createdAt: new Date().toISOString(),
      };
      db.bookings.push(booking);
      return booking;
    });
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("bookings")
    .insert({
      id,
      player_id: user.id,
      trainer_id: trainer.id,
      player_name: user.fullName,
      trainer_name: trainer.displayName,
      status: "pending",
      amount_cents: trainer.priceCents,
      currency: trainer.currency,
      scheduled_at: scheduledAt,
      player_notes: notes || null,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapBooking(data);
}

export async function updateBookingStatus(id: string, status: BookingStatus): Promise<void> {
  if (!CHECK_ORDER.includes(status)) throw new Error("Estado de reserva no válido.");
  if (isDemoMode()) {
    await updateDb((db) => {
      const booking = db.bookings.find((b) => b.id === id);
      if (booking) booking.status = status;
    });
    return;
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function listPlayerReviews(userId: string): Promise<Review[]> {
  if (isDemoMode()) {
    const db = await readDb();
    return db.reviews.filter((r) => r.playerId === userId);
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("player_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapReview);
}

export async function createReview(
  user: Profile,
  bookingId: string,
  rating: number,
  comment: string,
): Promise<Review> {
  const value = Math.max(0, Math.min(5, Math.round(rating)));
  if (isDemoMode()) {
    return updateDb((db) => {
      const booking = db.bookings.find((b) => b.id === bookingId && b.playerId === user.id);
      if (!booking) throw new Error("Reserva no encontrada.");
      if (booking.status !== "completed") {
        throw new Error("La reseña se habilita cuando la sesión está completada.");
      }
      if (db.reviews.some((r) => r.bookingId === bookingId)) {
        throw new Error("Ya has valorado esta sesión.");
      }
      const review: Review = {
        id: randomUUID(),
        bookingId,
        playerId: user.id,
        playerName: user.fullName,
        trainerId: booking.trainerId,
        rating: value,
        comment: comment.trim(),
        status: "published",
        createdAt: new Date().toISOString(),
      };
      db.reviews.push(review);
      const trainer = db.trainers.find((t) => t.id === booking.trainerId);
      if (trainer) {
        const total = trainer.rating * trainer.ratingCount + value;
        trainer.ratingCount += 1;
        trainer.rating = Math.round((total / trainer.ratingCount) * 10) / 10;
      }
      return review;
    });
  }
  const supabase = await createSupabaseServerClient();
  const booking = await getBooking(bookingId);
  if (!booking || booking.playerId !== user.id) throw new Error("Reserva no encontrada.");
  if (booking.status !== "completed") throw new Error("La sesión todavía no está completada.");
  const { data, error } = await supabase
    .from("reviews")
    .insert({
      booking_id: bookingId,
      player_id: user.id,
      player_name: user.fullName,
      trainer_id: booking.trainerId,
      rating: value,
      comment: comment.trim(),
      status: "published",
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapReview(data);
}

export async function listUserOrders(userId: string): Promise<Order[]> {
  if (isDemoMode()) {
    const db = await readDb();
    return db.orders.filter((o) => o.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapOrder);
}

export async function createOrder(
  user: Profile,
  kind: "booking" | "pro",
  amountCents: number,
  bookingId: string | null = null,
): Promise<Order> {
  const id = randomUUID();
  if (isDemoMode()) {
    return updateDb((db) => {
      const order: Order = {
        id,
        userId: user.id,
        userName: user.fullName,
        kind,
        bookingId,
        amountCents,
        currency: "EUR",
        status: "pending",
        stripeSessionId: null,
        createdAt: new Date().toISOString(),
      };
      db.orders.push(order);
      return order;
    });
  }
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("orders")
    .insert({
      id,
      user_id: user.id,
      user_name: user.fullName,
      kind,
      booking_id: bookingId,
      amount_cents: amountCents,
      currency: "EUR",
      status: "pending",
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapOrder(data);
}

export async function getOrder(id: string): Promise<Order | null> {
  if (isDemoMode()) {
    const db = await readDb();
    return db.orders.find((o) => o.id === id) ?? null;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("orders").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapOrder(data) : null;
}

export async function markOrderPaid(
  orderId: string,
  stripeSessionId: string,
  paymentIntent: string | null = null,
): Promise<void> {
  if (isDemoMode()) {
    await updateDb((db) => {
      const order = db.orders.find((o) => o.id === orderId);
      if (!order || order.status === "paid") return;
      order.status = "paid";
      order.stripeSessionId = stripeSessionId;
      order.stripePaymentIntent = paymentIntent;
      if (order.kind === "booking" && order.bookingId) {
        const booking = db.bookings.find((b) => b.id === order.bookingId);
        if (booking) {
          booking.status = "paid";
          booking.stripeSessionId = stripeSessionId;
        }
      }
      if (order.kind === "pro") {
        const user = db.users.find((u) => u.id === order.userId);
        if (user) {
          const base =
            user.proUntil && new Date(user.proUntil) > new Date()
              ? new Date(user.proUntil)
              : new Date();
          base.setMonth(base.getMonth() + 1);
          user.proUntil = base.toISOString();
        }
      }
    });
    return;
  }
  const admin = createSupabaseAdminClient();
  const { data: order } = await admin.from("orders").select("*").eq("id", orderId).maybeSingle();
  if (!order || order.status === "paid") return;
  await admin
    .from("orders")
    .update({
      status: "paid",
      stripe_session_id: stripeSessionId,
      stripe_payment_intent: paymentIntent,
    })
    .eq("id", orderId);
  if (order.kind === "booking" && order.booking_id) {
    await admin
      .from("bookings")
      .update({ status: "paid", stripe_session_id: stripeSessionId })
      .eq("id", order.booking_id);
  }
  if (order.kind === "pro") {
    const { data: profile } = await admin
      .from("profiles")
      .select("pro_until")
      .eq("id", order.user_id)
      .maybeSingle();
    const base =
      profile?.pro_until && new Date(profile.pro_until) > new Date()
        ? new Date(profile.pro_until)
        : new Date();
    base.setMonth(base.getMonth() + 1);
    await admin.from("profiles").update({ pro_until: base.toISOString() }).eq("id", order.user_id);
  }
}

export async function updateProfile(
  userId: string,
  patch: { fullName?: string; heightCm?: number | null; level?: Level; goal?: string | null },
): Promise<void> {
  if (isDemoMode()) {
    await updateDb((db) => {
      const user = db.users.find((u) => u.id === userId);
      if (!user) return;
      if (patch.fullName !== undefined) user.fullName = patch.fullName;
      if (patch.heightCm !== undefined) user.heightCm = patch.heightCm;
      if (patch.level !== undefined) user.level = patch.level;
      if (patch.goal !== undefined) user.goal = patch.goal;
    });
    return;
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: patch.fullName,
      height_cm: patch.heightCm,
      level: patch.level,
      goal: patch.goal,
    })
    .eq("id", userId);
  if (error) throw new Error(error.message);
}

/* ------------------------------------------------------------------ */
/* Progreso de aprendizaje                                            */
/* ------------------------------------------------------------------ */

export async function listLessonProgress(userId: string): Promise<string[]> {
  if (isDemoMode()) {
    const db = await readDb();
    return db.lessonProgress.filter((p) => p.userId === userId).map((p) => p.lessonSlug);
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("lesson_progress")
    .select("lesson_slug")
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => row.lesson_slug);
}

export async function toggleLessonProgress(userId: string, slug: string): Promise<boolean> {
  if (isDemoMode()) {
    return updateDb((db) => {
      const index = db.lessonProgress.findIndex((p) => p.userId === userId && p.lessonSlug === slug);
      if (index >= 0) {
        db.lessonProgress.splice(index, 1);
        return false;
      }
      db.lessonProgress.push({ userId, lessonSlug: slug, completedAt: new Date().toISOString() });
      return true;
    });
  }
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("lesson_progress")
    .select("lesson_slug")
    .eq("user_id", userId)
    .eq("lesson_slug", slug)
    .maybeSingle();
  if (data) {
    const { error } = await supabase
      .from("lesson_progress")
      .delete()
      .eq("user_id", userId)
      .eq("lesson_slug", slug);
    if (error) throw new Error(error.message);
    return false;
  }
  const { error } = await supabase
    .from("lesson_progress")
    .insert({ user_id: userId, lesson_slug: slug });
  if (error) throw new Error(error.message);
  return true;
}

export async function listPlanProgress(userId: string, planSlug: string): Promise<number[]> {
  if (isDemoMode()) {
    const db = await readDb();
    return db.planProgress
      .filter((p) => p.userId === userId && p.planSlug === planSlug)
      .map((p) => p.week);
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("plan_progress")
    .select("week")
    .eq("user_id", userId)
    .eq("plan_slug", planSlug);
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => row.week);
}

export async function togglePlanWeek(userId: string, planSlug: string, week: number): Promise<boolean> {
  if (isDemoMode()) {
    return updateDb((db) => {
      const index = db.planProgress.findIndex(
        (p) => p.userId === userId && p.planSlug === planSlug && p.week === week,
      );
      if (index >= 0) {
        db.planProgress.splice(index, 1);
        return false;
      }
      db.planProgress.push({
        userId,
        planSlug,
        week,
        completedAt: new Date().toISOString(),
      });
      return true;
    });
  }
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("plan_progress")
    .select("week")
    .eq("user_id", userId)
    .eq("plan_slug", planSlug)
    .eq("week", week)
    .maybeSingle();
  if (data) {
    const { error } = await supabase
      .from("plan_progress")
      .delete()
      .eq("user_id", userId)
      .eq("plan_slug", planSlug)
      .eq("week", week);
    if (error) throw new Error(error.message);
    return false;
  }
  const { error } = await supabase.from("plan_progress").insert({
    user_id: userId,
    plan_slug: planSlug,
    week,
  });
  if (error) throw new Error(error.message);
  return true;
}

/* ------------------------------------------------------------------ */
/* Administración                                                     */
/* ------------------------------------------------------------------ */

export async function getAdminStats(): Promise<AdminStats> {
  if (isDemoMode()) {
    const db = await readDb();
    const paid = db.orders.filter((o) => o.status === "paid");
    return {
      users: db.users.length,
      players: db.users.filter((u) => u.role === "player").length,
      trainers: db.trainers.length,
      jumps: db.jumps.length,
      bookings: db.bookings.length,
      revenueCents: paid.reduce((sum, o) => sum + o.amountCents, 0),
      pendingVerifications: db.trainers.filter((t) => !t.verified).length,
      pendingReviews: db.reviews.filter((r) => r.status === "pending").length,
    };
  }
  const admin = createSupabaseAdminClient();
  const [users, trainers, jumps, bookings, orders, reviews, pendingTrainers, pendingReviews] =
    await Promise.all([
      admin.from("profiles").select("role", { count: "exact" }),
      admin.from("trainers").select("id", { count: "exact", head: true }),
      admin.from("jump_sessions").select("id", { count: "exact", head: true }),
      admin.from("bookings").select("id", { count: "exact", head: true }),
      admin.from("orders").select("amount_cents,status").eq("status", "paid"),
      admin.from("reviews").select("status"),
      admin.from("trainers").select("id", { count: "exact", head: true }).eq("verified", false),
      admin.from("reviews").select("id", { count: "exact", head: true }).eq("status", "pending"),
    ]);
  const roles = users.data ?? [];
  return {
    users: roles.length,
    players: roles.filter((r) => r.role === "player").length,
    trainers: trainers.count ?? 0,
    jumps: jumps.count ?? 0,
    bookings: bookings.count ?? 0,
    revenueCents: (orders.data ?? []).reduce((sum, o) => sum + (o.amount_cents ?? 0), 0),
    pendingVerifications: pendingTrainers.count ?? 0,
    pendingReviews: pendingReviews.count ?? 0,
  };
}

export async function listLoginEvents(limit = 60): Promise<LoginEvent[]> {
  if (isDemoMode()) {
    const db = await readDb();
    return [...(db.loginEvents ?? [])]
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, limit);
  }
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("login_events")
    .select("*")
    .order("at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    id: row.id,
    userId: row.user_id ?? "",
    email: row.email ?? "",
    fullName: row.full_name ?? "Atleta",
    method: row.method as LoginEvent["method"],
    at: row.at,
  }));
}

export async function listAllUsers(): Promise<Profile[]> {
  if (isDemoMode()) {
    const db = await readDb();
    return db.users
      .map(({ password: _password, ...profile }) => profile)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.from("profiles").select("*").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    id: row.id,
    email: row.email ?? "",
    fullName: row.full_name ?? "Atleta",
    role: row.role,
    avatarUrl: row.avatar_url,
    heightCm: row.height_cm,
    level: row.level,
    goal: row.goal,
    proUntil: row.pro_until,
    suspended: row.suspended,
    twoFactorEnabled: Boolean(row.two_factor_enabled),
    lastLoginAt: row.last_login_at ?? null,
    lastSeenAt: row.last_seen_at ?? null,
    loginCount: row.login_count ?? 0,
    lastAuthMethod: row.last_auth_method ?? null,
    createdAt: row.created_at,
  }));
}

export async function adminSetUserRole(userId: string, role: Role): Promise<void> {
  if (!["player", "trainer", "admin"].includes(role)) throw new Error("Rol no válido.");
  if (isDemoMode()) {
    await updateDb((db) => {
      const user = db.users.find((u) => u.id === userId);
      if (user) user.role = role;
    });
    return;
  }
  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("profiles").update({ role }).eq("id", userId);
  if (error) throw new Error(error.message);
}

export async function adminSetUserSuspended(userId: string, suspended: boolean): Promise<void> {
  if (isDemoMode()) {
    await updateDb((db) => {
      const user = db.users.find((u) => u.id === userId);
      if (user) user.suspended = suspended;
    });
    return;
  }
  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("profiles").update({ suspended }).eq("id", userId);
  if (error) throw new Error(error.message);
}

export async function listAllTrainersAdmin(): Promise<Trainer[]> {
  if (isDemoMode()) {
    const db = await readDb();
    return [...db.trainers].sort((a, b) => Number(a.verified) - Number(b.verified) || b.rating - a.rating);
  }
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.from("trainers").select("*").order("verified");
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapTrainer);
}

export async function adminSetTrainerVerified(id: string, verified: boolean): Promise<void> {
  if (isDemoMode()) {
    await updateDb((db) => {
      const trainer = db.trainers.find((t) => t.id === id);
      if (trainer) trainer.verified = verified;
    });
    return;
  }
  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("trainers").update({ verified }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function listAllBookingsAdmin(): Promise<(Booking & { trainer?: Trainer })[]> {
  if (isDemoMode()) {
    const db = await readDb();
    return db.bookings
      .map((b) => ({
        ...b,
        playerName: b.playerName ?? nameOf(db.users, b.playerId),
        trainerName: b.trainerName ?? db.trainers.find((t) => t.id === b.trainerId)?.displayName,
        trainer: db.trainers.find((t) => t.id === b.trainerId),
      }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("bookings")
    .select("*, trainers:trainer_id(*)")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapBooking);
}

export async function listAllOrdersAdmin(): Promise<Order[]> {
  if (isDemoMode()) {
    const db = await readDb();
    return db.orders
      .map((o) => ({ ...o, userName: o.userName ?? nameOf(db.users, o.userId) }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapOrder);
}

export async function listAllReviewsAdmin(): Promise<Review[]> {
  if (isDemoMode()) {
    const db = await readDb();
    return [...db.reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.from("reviews").select("*").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapReview);
}

export async function adminSetReviewStatus(id: string, status: ReviewStatus): Promise<void> {
  if (isDemoMode()) {
    await updateDb((db) => {
      const review = db.reviews.find((r) => r.id === id);
      if (review) review.status = status;
    });
    return;
  }
  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("reviews").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function adminSetBookingStatus(id: string, status: BookingStatus): Promise<void> {
  if (isDemoMode()) {
    await updateDb((db) => {
      const booking = db.bookings.find((b) => b.id === id);
      if (booking) booking.status = status;
    });
    return;
  }
  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("bookings").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function adminRefundOrder(id: string): Promise<void> {
  if (isDemoMode()) {
    await updateDb((db) => {
      const order = db.orders.find((o) => o.id === id);
      if (order) order.status = "refunded";
      if (order?.bookingId) {
        const booking = db.bookings.find((b) => b.id === order.bookingId);
        if (booking) booking.status = "refunded";
      }
    });
    return;
  }
  const admin = createSupabaseAdminClient();
  const { data: order } = await admin.from("orders").select("*").eq("id", id).maybeSingle();
  if (!order) throw new Error("Pedido no encontrado.");
  if (order.stripe_payment_intent && process.env.STRIPE_SECRET_KEY) {
    const { getStripe } = await import("./stripe");
    await getStripe().refunds.create({ payment_intent: order.stripe_payment_intent });
  }
  await admin.from("orders").update({ status: "refunded" }).eq("id", id);
  if (order.booking_id) {
    await admin.from("bookings").update({ status: "refunded" }).eq("id", order.booking_id);
  }
}

export async function listAllJumpsAdmin(): Promise<JumpSession[]> {
  if (isDemoMode()) {
    const db = await readDb();
    return [...db.jumps].sort((a, b) => b.measuredAt.localeCompare(a.measuredAt));
  }
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("jump_sessions")
    .select("*")
    .order("measured_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapJump);
}

export { createSupabaseAdminClient };
