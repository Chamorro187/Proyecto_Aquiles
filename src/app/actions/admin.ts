"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import {
  adminRefundOrder,
  adminSetBookingStatus,
  adminSetReviewStatus,
  adminSetTrainerVerified,
  adminSetUserRole,
  adminSetUserSuspended,
} from "@/lib/data";
import { isDemoMode } from "@/lib/env";
import { getT } from "@/lib/i18n";
import { resetDemoDb } from "@/lib/demo-store";
import type { BookingStatus, ReviewStatus, Role } from "@/lib/types";

export async function adminSetRoleAction(formData: FormData): Promise<void> {
  const { t } = await getT();
  const admin = await requireAdmin();
  const userId = String(formData.get("userId") ?? "");
  const role = String(formData.get("role") ?? "") as Role;
  if (!["player", "trainer", "admin"].includes(role)) {
    redirect(`/app/admin/usuarios?error=${encodeURIComponent(t("Rol no válido"))}`);
  }
  if (userId === admin.id && role !== "admin") {
    redirect(
      `/app/admin/usuarios?error=${encodeURIComponent(
        t("No puedes quitarte tu propio rol de administrador"),
      )}`,
    );
  }
  try {
    await adminSetUserRole(userId, role);
  } catch (cause) {
    const message = cause instanceof Error ? t(cause.message) : t("No se pudo cambiar el rol");
    redirect(`/app/admin/usuarios?error=${encodeURIComponent(message)}`);
  }
  revalidatePath("/app/admin/usuarios");
  redirect("/app/admin/usuarios?ok=rol");
}

export async function adminSuspendUserAction(formData: FormData): Promise<void> {
  const { t } = await getT();
  const admin = await requireAdmin();
  const userId = String(formData.get("userId") ?? "");
  if (userId === admin.id) {
    redirect(
      `/app/admin/usuarios?error=${encodeURIComponent(t("No puedes suspender tu propia cuenta"))}`,
    );
  }
  const suspended = String(formData.get("suspended") ?? "") === "1";
  await adminSetUserSuspended(userId, suspended);
  revalidatePath("/app/admin/usuarios");
  redirect("/app/admin/usuarios?ok=estado");
}

export async function adminVerifyTrainerAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const trainerId = String(formData.get("trainerId") ?? "");
  const verified = String(formData.get("verified") ?? "") === "1";
  await adminSetTrainerVerified(trainerId, verified);
  revalidatePath("/app/admin/entrenadores");
  revalidatePath("/entrenadores");
  redirect("/app/admin/entrenadores?ok=verificacion");
}

export async function adminSetReviewStatusAction(formData: FormData): Promise<void> {
  const { t } = await getT();
  await requireAdmin();
  const id = String(formData.get("reviewId") ?? "");
  const status = String(formData.get("status") ?? "") as ReviewStatus;
  if (!["published", "pending", "hidden"].includes(status)) {
    redirect(`/app/admin/resenas?error=${encodeURIComponent(t("Estado no válido"))}`);
  }
  await adminSetReviewStatus(id, status);
  revalidatePath("/app/admin/resenas");
  revalidatePath("/entrenadores");
  redirect("/app/admin/resenas?ok=moderacion");
}

export async function adminSetBookingStatusAction(formData: FormData): Promise<void> {
  const { t } = await getT();
  await requireAdmin();
  const id = String(formData.get("bookingId") ?? "");
  const status = String(formData.get("status") ?? "") as BookingStatus;
  if (!["pending", "paid", "completed", "cancelled", "refunded"].includes(status)) {
    redirect(`/app/admin/pedidos?error=${encodeURIComponent(t("Estado no válido"))}`);
  }
  await adminSetBookingStatus(id, status);
  revalidatePath("/app/admin/pedidos");
  redirect("/app/admin/pedidos?ok=reserva");
}

export async function adminRefundOrderAction(formData: FormData): Promise<void> {
  const { t } = await getT();
  await requireAdmin();
  const id = String(formData.get("orderId") ?? "");
  try {
    await adminRefundOrder(id);
  } catch (cause) {
    const message = cause instanceof Error ? t(cause.message) : t("No se pudo reembolsar");
    redirect(`/app/admin/pedidos?error=${encodeURIComponent(message)}`);
  }
  revalidatePath("/app/admin/pedidos");
  redirect("/app/admin/pedidos?ok=reembolso");
}

export async function adminResetDemoAction(): Promise<void> {
  const { t } = await getT();
  await requireAdmin();
  if (!isDemoMode()) {
    redirect(
      `/app/admin?error=${encodeURIComponent(t("El reset solo existe en modo demo"))}`,
    );
  }
  await resetDemoDb();
  revalidatePath("/", "layout");
  redirect("/acceder?mensaje=demo-reiniciado");
}
