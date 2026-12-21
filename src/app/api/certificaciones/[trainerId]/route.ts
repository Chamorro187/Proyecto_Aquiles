import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getTrainer } from "@/lib/data";
import { isDemoMode } from "@/lib/env";
import {
  findCertificationObject,
  readDemoCertification,
  signedCertificationUrl,
} from "@/lib/certifications";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ trainerId: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const { trainerId } = await context.params;
  const trainer = await getTrainer(trainerId);
  if (!trainer) {
    return NextResponse.json({ error: "Entrenador no encontrado" }, { status: 404 });
  }

  const owner = Boolean(trainer.userId && trainer.userId === user.id);
  if (user.role !== "admin" && !owner) {
    return NextResponse.json({ error: "Sin acceso" }, { status: 403 });
  }

  if (isDemoMode()) {
    if (!trainer.certificationPath) {
      return NextResponse.json({ error: "Sin título" }, { status: 404 });
    }
    const file = await readDemoCertification(trainer.certificationPath);
    if (!file) {
      return NextResponse.json({ error: "Sin título" }, { status: 404 });
    }
    return new NextResponse(new Uint8Array(file.body), {
      headers: {
        "Content-Type": file.contentType,
        "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(file.fileName)}`,
        "Cache-Control": "no-store",
      },
    });
  }

  if (!trainer.userId) {
    return NextResponse.json({ error: "Sin título" }, { status: 404 });
  }
  const found = await findCertificationObject(trainer.userId);
  if (!found) {
    return NextResponse.json({ error: "Sin título" }, { status: 404 });
  }
  const signed = await signedCertificationUrl(found.path);
  if (!signed) {
    return NextResponse.json({ error: "Sin título" }, { status: 404 });
  }
  return NextResponse.redirect(signed);
}
