import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("Stripe no está configurado. Añade STRIPE_SECRET_KEY.");
  }
  if (!client) {
    client = new Stripe(key, {
      appInfo: { name: "Aquiles", version: "1.0.0" },
    });
  }
  return client;
}
