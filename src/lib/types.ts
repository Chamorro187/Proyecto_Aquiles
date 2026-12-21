export type Role = "player" | "trainer" | "admin";
export type Level = "Principiante" | "Intermedio" | "Avanzado";
export type JumpModality = "standing" | "approach";
export type BookingStatus = "pending" | "paid" | "completed" | "cancelled" | "refunded";
export type ReviewStatus = "published" | "pending" | "hidden";
export type OrderKind = "booking" | "pro";
export type OrderStatus = "pending" | "paid" | "refunded";

export type Profile = {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  avatarUrl: string | null;
  heightCm: number | null;
  level: Level;
  goal: string | null;
  proUntil: string | null;
  suspended: boolean;
  twoFactorEnabled?: boolean;
  lastLoginAt?: string | null;
  lastSeenAt?: string | null;
  loginCount?: number;
  lastAuthMethod?: LoginMethod | null;
  createdAt: string;
};

export type LoginMethod = "password" | "demo" | "google" | "registro";

export type LoginEvent = {
  id: string;
  userId: string;
  email: string;
  fullName: string;
  method: LoginMethod;
  at: string;
};

export type Trainer = {
  id: string;
  userId: string | null;
  displayName: string;
  federation: string;
  certificationId: string;
  verified: boolean;
  specialties: string[];
  languages: string[];
  level: Level | "Todos";
  priceCents: number;
  currency: string;
  bio: string;
  availability: string[];
  rating: number;
  ratingCount: number;
  sessionsCount: number;
  active: boolean;
  createdAt: string;
  /** Ruta del título subido. Solo se rellena en modo demo; en Supabase se deriva del usuario. */
  certificationPath?: string | null;
  /** Nombre original del archivo de título, para mostrarlo en el panel. */
  certificationFileName?: string | null;
};

export type JumpSession = {
  id: string;
  userId: string;
  modality: JumpModality;
  heightCm: number;
  flightTimeMs: number | null;
  source: "video" | "manual";
  videoPath: string | null;
  notes: string | null;
  measuredAt: string;
  createdAt: string;
};

export type Finding = {
  area: string;
  severity: "alta" | "media" | "baja";
  title: string;
  detail: string;
};

export type Recommendation = {
  priority: number;
  title: string;
  detail: string;
  drill: string;
  lessonSlug: string | null;
};

export type AIAnalysis = {
  id: string;
  sessionId: string;
  userId: string;
  status: "pendiente" | "lista" | "error";
  score: number;
  summary: string;
  findings: Finding[];
  recommendations: Recommendation[];
  references: { title: string; note: string; lessonSlug: string | null }[];
  engine: string;
  createdAt: string;
};

export type Booking = {
  id: string;
  playerId: string;
  trainerId: string;
  trainerName?: string;
  playerName?: string;
  status: BookingStatus;
  amountCents: number;
  currency: string;
  scheduledAt: string;
  playerNotes: string | null;
  stripeSessionId: string | null;
  createdAt: string;
};

export type Review = {
  id: string;
  bookingId: string;
  playerId: string;
  playerName: string;
  trainerId: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
  createdAt: string;
};

export type Order = {
  id: string;
  userId: string;
  userName?: string;
  kind: OrderKind;
  bookingId: string | null;
  amountCents: number;
  currency: string;
  status: OrderStatus;
  stripeSessionId: string | null;
  stripePaymentIntent?: string | null;
  createdAt: string;
};

export type LessonSection = {
  heading: string;
  body: string;
};

export type Lesson = {
  slug: string;
  title: string;
  level: Level;
  category: "Técnica" | "Potencia" | "Fuerza" | "Salud";
  minutes: number;
  summary: string;
  content: LessonSection[];
  drills: string[];
  published: boolean;
  position: number;
};

export type PlanWeek = {
  week: number;
  focus: string;
  sessions: { day: string; title: string; detail: string }[];
};

export type Plan = {
  slug: string;
  title: string;
  weeks: number;
  level: Level;
  goal: string;
  summary: string;
  weeksData: PlanWeek[];
  published: boolean;
};

export type AIQuota = {
  used: number;
  limit: number;
  remaining: number;
  pro: boolean;
};

export type DemoUser = Profile & { password: string };

export type LessonProgress = {
  userId: string;
  lessonSlug: string;
  completedAt: string;
};

export type PlanProgress = {
  userId: string;
  planSlug: string;
  week: number;
  completedAt: string;
};

export type AIUsageRow = {
  userId: string;
  monthKey: string;
  used: number;
};

export type DemoDB = {
  users: DemoUser[];
  trainers: Trainer[];
  jumps: JumpSession[];
  analyses: AIAnalysis[];
  bookings: Booking[];
  reviews: Review[];
  orders: Order[];
  lessons: Lesson[];
  plans: Plan[];
  lessonProgress: LessonProgress[];
  planProgress: PlanProgress[];
  aiUsage: AIUsageRow[];
  loginEvents: LoginEvent[];
};

export type AdminStats = {
  users: number;
  players: number;
  trainers: number;
  jumps: number;
  bookings: number;
  revenueCents: number;
  pendingVerifications: number;
  pendingReviews: number;
};

export type DashboardData = {
  profile: Profile;
  sessions: JumpSession[];
  latest: JumpSession | null;
  analysis: AIAnalysis | null;
  bookings: (Booking & { trainer?: Trainer })[];
  quota: AIQuota;
  pro: boolean;
};
