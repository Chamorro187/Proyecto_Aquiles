import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getOrder } from "@/lib/data";
import { isDemoMode, siteUrl, stripeEnabled } from "@/lib/env";
import { getStripe } from "@/lib/stripe";

export async function GET(request: NextRequest) {
  const orderId = request.nextUrl.searchParams.get("order");
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.redirect(
      new URL(`/acceder?next=${encodeURIComponent(`/pago/demo?order=${orderId ?? ""}`)}`, siteUrl()),
    );
  }
  if (!orderId) {
    return NextResponse.redirect(new URL("/precios?error=Pedido%20no%20encontrado", siteUrl()));
  }

  const order = await getOrder(orderId);
  if (!order || order.userId !== user.id) {
    return NextResponse.redirect(new URL("/precios?error=Pedido%20no%20encontrado", siteUrl()));
  }
  if (order.status === "paid") {
    return NextResponse.redirect(new URL(`/pago/exito?order=${order.id}`, siteUrl()));
  }

  if (isDemoMode() || !stripeEnabled()) {
    return NextResponse.redirect(new URL(`/pago/demo?order=${order.id}`, siteUrl()));
  }

  const stripe = getStripe();
  const title = order.kind === "pro" ? "Aquiles Pro · 30 días" : "Sesión con entrenador certificado";
  const description =
    order.kind === "pro"
      ? "Análisis IA ilimitados, planes y historial avanzado durante 30 días."
      : "Sesión individual reservada en Aquiles. Incluye revisión de vídeo y plan de tareas.";

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: user.email,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: order.amountCents,
          product_data: { name: title, description },
        },
      },
    ],
    metadata: {
      order_id: order.id,
      user_id: user.id,
      kind: order.kind,
    },
    success_url: `${siteUrl()}/pago/exito?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl()}/pago/cancelado?order=${order.id}`,
  });

  if (!session.url) {
    return NextResponse.redirect(new URL("/pago/cancelado?error=Stripe%20no%20devolvi%C3%B3%20URL", siteUrl()));
  }
  return NextResponse.redirect(session.url);
}
