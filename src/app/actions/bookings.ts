"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import {
  createBooking,
  createOrder,
  createReview,
  getBooking,
  getOrder,
  getTrainer,
  getTrainerByUserId,
  markOrderPaid,
  updateBookingStatus,
} from "@/lib/data";
import { isDemoMode, proPriceCents, stripeEnabled } from "@/lib/env";
import { getT } from "@/lib/i18n";
import {
  buildDemoReference,
  isPaymentMethodId,
  methodNeedsCardData,
} from "@/lib/payments";

// Todo pago pasa primero por el checkout de Aquiles, donde se elige el método.
// En modo real, el botón del checkout lleva a /api/stripe/checkout con el método.
function checkoutPath(orderId: string): string {
  return `/pago/checkout?order=${encodeURIComponent(orderId)}`;
}

export async function createBookingAction(formData: FormData): Promise<void> {
  const { t } = await getT();
  const user = await requireUser("/app/entrenadores");
  const trainerId = String(formData.get("trainerId") ?? "");
  const scheduledAt = String(formData.get("scheduledAt") ?? "");
  const notes = String(formData.get("notes") ?? "").trim().slice(0, 600);

  const trainer = await getTrainer(trainerId);
  if (!trainer || !trainer.verified || !trainer.active) {
    redirect(`/app/entrenadores?error=${encodeURIComponent(t("Entrenador no disponible"))}`);
  }
  const when = new Date(scheduledAt);
  if (Number.isNaN(when.getTime()) || when.getTime() < Date.now() + 60 * 60 * 1000) {
    redirect(
      `/app/entrenadores/${encodeURIComponent(trainerId)}?error=${encodeURIComponent(t("Elige una fecha válida"))}`,
    );
  }

  const booking = await createBooking(user, trainer, when.toISOString(), notes);
  const order = await createOrder(user, "booking", trainer.priceCents, booking.id);
  redirect(checkoutPath(order.id));
}

export async function startBookingPaymentAction(formData: FormData): Promise<void> {
  const { t } = await getT();
  const user = await requireUser("/app/reservas");
  const bookingId = String(formData.get("bookingId") ?? "");
  const booking = await getBooking(bookingId);
  if (!booking || booking.playerId !== user.id) {
    redirect(`/app/reservas?error=${encodeURIComponent(t("Reserva no encontrada"))}`);
  }
  if (booking.status === "paid" || booking.status === "completed") {
    redirect("/app/reservas");
  }
  const order = await createOrder(user, "booking", booking.amountCents, booking.id);
  redirect(checkoutPath(order.id));
}

export async function startProAction(): Promise<void> {
  const user = await requireUser("/precios");
  const order = await createOrder(user, "pro", proPriceCents());
  redirect(checkoutPath(order.id));
}

export async function demoPayAction(formData: FormData): Promise<void> {
  const { t } = await getT();
  const orderId = String(formData.get("orderId") ?? "");
  const user = await requireUser(`/pago/checkout?order=${encodeURIComponent(orderId)}`);
  const rawMethod = formData.get("method");
  const method = isPaymentMethodId(rawMethod) ? rawMethod : "card";
  const detail = String(formData.get("detail") ?? "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(-6);

  if (!isDemoMode() && stripeEnabled()) {
    redirect(
      `/pago/cancelado?error=${encodeURIComponent(t("El pago de prueba está desactivado"))}`,
    );
  }

  const order = await getOrder(orderId);
  if (!order || order.userId !== user.id) {
    redirect(`/pago/cancelado?error=${encodeURIComponent(t("Pedido no encontrado"))}`);
  }
  if (order.status === "paid") {
    redirect(`/pago/exito?order=${order.id}`);
  }

  // El formulario solo envía los últimos dígitos; se comprueba que el método traiga su dato.
  if (methodNeedsCardData(method) && !/^\d{4}$/.test(detail)) {
    redirect(
      `/pago/checkout?order=${order.id}&error=${encodeURIComponent(t("El número de tarjeta no es válido."))}`,
    );
  }
  if (method === "bizum" && !/^\d{4}$/.test(detail)) {
    redirect(
      `/pago/checkout?order=${order.id}&error=${encodeURIComponent(t("Escribe un móvil español de 9 cifras."))}`,
    );
  }

  const reference = buildDemoReference(method, detail || method, order.id);
  await markOrderPaid(order.id, reference, null);
  revalidatePath("/app", "layout");
  redirect(`/pago/exito?demo=1&order=${order.id}`);
}

export async function reviewBookingAction(formData: FormData): Promise<void> {
  const { t } = await getT();
  const user = await requireUser("/app/reservas");
  const bookingId = String(formData.get("bookingId") ?? "");
  const rating = Number(formData.get("rating") ?? 0);
  const comment = String(formData.get("comment") ?? "").trim().slice(0, 800);
  try {
    await createReview(user, bookingId, rating, comment);
  } catch (cause) {
    const message =
      cause instanceof Error ? t(cause.message) : t("No se pudo publicar la reseña");
    redirect(`/app/reservas?error=${encodeURIComponent(message)}`);
  }
  revalidatePath("/app/reservas");
  revalidatePath("/entrenadores");
  redirect("/app/reservas?ok=resena");
}

export async function completeBookingAction(formData: FormData): Promise<void> {
  const { t } = await getT();
  const user = await requireUser("/app");
  const bookingId = String(formData.get("bookingId") ?? "");
  const booking = await getBooking(bookingId);
  if (!booking) {
    redirect(`/app/reservas?error=${encodeURIComponent(t("Reserva no encontrada"))}`);
  }
  const trainer = await getTrainerByUserId(user.id);
  const allowed = user.role === "admin" || (trainer && trainer.id === booking.trainerId);
  if (!allowed) {
    redirect(`/app/reservas?error=${encodeURIComponent(t("No puedes cerrar esa reserva"))}`);
  }
  await updateBookingStatus(booking.id, "completed");
  revalidatePath("/app/reservas");
  revalidatePath("/app/entrenador");
  redirect("/app/reservas?ok=completada");
}
