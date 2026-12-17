import Link from "next/link";
import { ArrowLeft, ClipboardList } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { MeasureStudio } from "@/components/measure-studio";
import { getT } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return {
    title: t("Medir salto"),
    description: t("Mide el salto vertical desde vídeo o introduce una altura ya medida."),
  };
}

export default async function MeasurePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; modalidad?: string }>;
}) {
  const { t } = await getT();
  await requireUser("/app/medir");
  const params = await searchParams;
  const modality = params.modalidad === "approach" ? "approach" : "standing";

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">{t("Estudio de medición")}</p>
          <h1>{t("Un salto, una medida.")}</h1>
          <p className="page-sub">
            {t(
              "Graba el intento, marca despegue y aterrizaje y guarda la altura. La regla y el tiempo de vuelo quedan en el registro para poder comparar.",
            )}
          </p>
        </div>
        <div className="page-actions">
          <Link href="/app/historial" className="btn btn-outline">
            <ArrowLeft size={15} /> {t("Historial")}
          </Link>
          <Link href="/app/aprendizaje/geometria-del-salto" className="btn btn-ghost">
            <ClipboardList size={15} /> {t("Cómo medir")}
          </Link>
        </div>
      </header>

      {params.error && <div className="form-error">{params.error}</div>}

      <MeasureStudio defaultModality={modality} />
    </div>
  );
}
