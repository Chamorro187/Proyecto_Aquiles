"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import {
  createBooking,
  createOrder,
  createReview,
  getBooking,
  getTrainer,
  getTrainerByUserId,
  markOrderPaid,
  updateBookingStatus,
} from "@/lib/data";
import { isDemoMode, stripeEnabled } from "@/lib/env";

// En demo no se pasa por la ruta de API: el POST del formulario de pago
// acabaría en /api/stripe/checkout (solo GET) y devolvería 405.
function checkoutPath(orderId: string): string {
  if (isDemoMode() || !stripeEnabled()) {
    return `/pago/demo?order=${orderId}`;
  }
  return `/api/stripe/checkout?order=${orderId}`;
}

export async function createBookingAction(formData: FormData): Promise<void> {
  const user = await requireUser("/app/entrenadores");
  const trainerId = String(formData.get("trainerId") ?? "");
  const scheduledAt = String(formData.get("scheduledAt") ?? "");
  const notes = String(formData.get("notes") ?? "").trim().slice(0, 600);

  const trainer = await getTrainer(trainerId);
  if (!trainer || !trainer.verified || !trainer.active) {
    redirect("/app/entrenadores?error=Entrenador%20no%20disponible");
  }
  const when = new Date(scheduledAt);
  if (Number.isNaN(when.getTime()) || when.getTime() < Date.now() + 60 * 60 * 1000) {
    redirect(`/app/entrenadores/${encodeURIComponent(trainerId)}?error=Elige%20una%20fecha%20v%C3%A1lida`);
  }

  const booking = await createBooking(user, trainer, when.toISOString(), notes);
  const order = await createOrder(user, "booking", trainer.priceCents, booking.id);
  redirect(checkoutPath(order.id));
}

export async function startBookingPaymentAction(formData: FormData): Promise<void> {
  const user = await requireUser("/app/reservas");
  const bookingId = String(formData.get("bookingId") ?? "");
  const booking = await getBooking(bookingId);
  if (!booking || booking.playerId !== user.id) {
    redirect("/app/reservas?error=Reserva%20no%20encontrada");
  }
  if (booking.status === "paid" || booking.status === "completed") {
    redirect("/app/reservas");
  }
  const order = await createOrder(user, "booking", booking.amountCents, booking.id);
  redirect(checkoutPath(order.id));
}

export async function startProAction(): Promise<void> {
  const user = await requireUser("/precios");
  const order = await createOrder(user, "pro", 990);
  redirect(checkoutPath(order.id));
}

export async function demoPayAction(formData: FormData): Promise<void> {
  const user = await requireUser("/app");
  const orderId = String(formData.get("orderId") ?? "");
  if (!isDemoMode() && stripeEnabled()) {
    redirect("/pago/cancelado?error=El%20pago%20de%20prueba%20est%C3%A1%20desactivado");
  }
  const { getOrder } = await import("@/lib/data");
  const order = await getOrder(orderId);
  if (!order || order.userId !== user.id) {
    redirect("/pago/cancelado?error=Pedido%20no%20encontrado");
  }
  await markOrderPaid(order.id, `demo_${order.id}`, null);
  revalidatePath("/app", "layout");
  redirect(`/pago/exito?demo=1&order=${order.id}`);
}

export async function reviewBookingAction(formData: FormData): Promise<void> {
  const user = await requireUser("/app/reservas");
  const bookingId = String(formData.get("bookingId") ?? "");
  const rating = Number(formData.get("rating") ?? 0);
  const comment = String(formData.get("comment") ?? "").trim().slice(0, 800);
  try {
    await createReview(user, bookingId, rating, comment);
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : "No se pudo publicar la reseña";
    redirect(`/app/reservas?error=${encodeURIComponent(message)}`);
  }
  revalidatePath("/app/reservas");
  revalidatePath("/entrenadores");
  redirect("/app/reservas?ok=resena");
}

export async function completeBookingAction(formData: FormData): Promise<void> {
  const user = await requireUser("/app");
  const bookingId = String(formData.get("bookingId") ?? "");
  const booking = await getBooking(bookingId);
  if (!booking) redirect("/app/reservas?error=Reserva%20no%20encontrada");
  const trainer = await getTrainerByUserId(user.id);
  const allowed = user.role === "admin" || (trainer && trainer.id === booking.trainerId);
  if (!allowed) redirect("/app/reservas?error=No%20puedes%20cerrar%20esa%20reserva");
  await updateBookingStatus(booking.id, "completed");
  revalidatePath("/app/reservas");
  revalidatePath("/app/entrenador");
  redirect("/app/reservas?ok=completada");
}
