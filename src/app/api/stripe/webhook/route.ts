import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { markOrderPaid } from "@/lib/data";
import { buildStripeReference, isPaymentMethodId } from "@/lib/payments";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");

  if (!secret || !signature) {
    return NextResponse.json({ error: "Webhook no configurado." }, { status: 400 });
  }

  const body = await request.text();
  const stripe = getStripe();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, secret);
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : "Firma no válida.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.order_id;
    if (orderId && session.payment_status === "paid") {
      const paymentIntent =
        typeof session.payment_intent === "string" ? session.payment_intent : null;
      const selected = session.metadata?.payment_method;
      // La referencia guarda el método elegido para mostrarlo en pedidos y en el justificante.
      const reference = isPaymentMethodId(selected)
        ? buildStripeReference(selected, session.id)
        : session.id;
      await markOrderPaid(orderId, reference, paymentIntent);
    }
  }

  if (event.type === "charge.refunded") {
    const charge = event.data.object as Stripe.Charge;
    const paymentIntent =
      typeof charge.payment_intent === "string" ? charge.payment_intent : null;
    if (paymentIntent) {
      const admin = (await import("@/lib/supabase/admin")).createSupabaseAdminClient();
      const { data: order } = await admin
        .from("orders")
        .select("id, booking_id")
        .eq("stripe_payment_intent", paymentIntent)
        .maybeSingle();
      if (order) {
        await admin.from("orders").update({ status: "refunded" }).eq("id", order.id);
        if (order.booking_id) {
          await admin.from("bookings").update({ status: "refunded" }).eq("id", order.booking_id);
        }
      }
    }
  }

  return NextResponse.json({ received: true });
}
