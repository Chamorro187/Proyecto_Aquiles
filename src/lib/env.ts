export function isDemoMode(): boolean {
  if (process.env.AQUILES_DEMO === "1") return true;
  return !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
}

export function siteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "http://localhost:3000";
}

export function stripeEnabled(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function aiEnabled(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

export function proPriceCents(): number {
  return 990;
}
