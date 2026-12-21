import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getOrder } from "@/lib/data";
import { isDemoMode, siteUrl, stripeEnabled } from "@/lib/env";
import { getStripe } from "@/lib/stripe";
import { isPaymentMethodId, paymentMethodInfo } from "@/lib/payments";

export async function GET(request: NextRequest) {
  const orderId = request.nextUrl.searchParams.get("order");
  const methodParam = request.nextUrl.searchParams.get("method");
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.redirect(
      new URL(
        `/acceder?next=${encodeURIComponent(`/pago/checkout?order=${orderId ?? ""}`)}`,
        siteUrl(),
      ),
    );
  }
  if (!orderId) {
    return NextResponse.redirect(
      new URL(`/precios?error=${encodeURIComponent("Pedido no encontrado")}`, siteUrl()),
    );
  }

  const order = await getOrder(orderId);
  if (!order || order.userId !== user.id) {
    return NextResponse.redirect(
      new URL(`/precios?error=${encodeURIComponent("Pedido no encontrado")}`, siteUrl()),
    );
  }
  if (order.status === "paid") {
    return NextResponse.redirect(new URL(`/pago/exito?order=${order.id}`, siteUrl()));
  }

  const checkoutUrl = new URL(`/pago/checkout?order=${order.id}`, siteUrl());
  if (isDemoMode() || !stripeEnabled()) {
    return NextResponse.redirect(checkoutUrl);
  }

  // El método elegido en Aquiles decide los tipos que acepta Stripe Checkout.
  // SDK v23 (API 2026-11-18.endive) sustituyó payment_method_types por
  // allowed_payment_method_types, que filtra los métodos activos de la cuenta.
  // imagin y las carteras van como card; Bizum y PayPal se piden por su tipo propio.
  const method = paymentMethodInfo(isPaymentMethodId(methodParam) ? methodParam : "card");
  const stripe = getStripe();
  const title = order.kind === "pro" ? "Aquiles Pro · 30 días" : "Sesión con entrenador certificado";
  const description =
    order.kind === "pro"
      ? "Análisis IA ilimitados, planes y historial avanzado durante 30 días."
      : "Sesión individual reservada en Aquiles. Incluye revisión de vídeo y plan de tareas.";

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: user.email,
      allowed_payment_method_types: method.stripeTypes,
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
        payment_method: method.id,
      },
      success_url: `${siteUrl()}/pago/exito?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl()}/pago/cancelado?order=${order.id}`,
    });

    if (!session.url) throw new Error("Stripe no devolvió URL de checkout.");
    return NextResponse.redirect(session.url);
  } catch (cause) {
    // Lo habitual: el método (Bizum, PayPal) no está activado en la cuenta de Stripe.
    console.error("[stripe] creación del checkout:", cause);
    checkoutUrl.searchParams.set("error", "metodo");
    return NextResponse.redirect(checkoutUrl);
  }
}
