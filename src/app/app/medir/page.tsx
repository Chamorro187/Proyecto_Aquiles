import Link from "next/link";
import { ArrowLeft, ClipboardList } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { MeasureStudio } from "@/components/measure-studio";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Medir salto",
  description: "Mide el salto vertical desde vídeo o introduce una altura ya medida.",
};

export default async function MeasurePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; modalidad?: string }>;
}) {
  await requireUser("/app/medir");
  const params = await searchParams;
  const modality = params.modalidad === "approach" ? "approach" : "standing";

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Estudio de medición</p>
          <h1>Un salto, una medida.</h1>
          <p className="page-sub">
            Graba el intento, marca despegue y aterrizaje y guarda la altura. La regla y el tiempo
            de vuelo quedan en el registro para poder comparar.
          </p>
        </div>
        <div className="page-actions">
          <Link href="/app/historial" className="btn btn-outline">
            <ArrowLeft size={15} /> Historial
          </Link>
          <Link href="/app/aprendizaje/geometria-del-salto" className="btn btn-ghost">
            <ClipboardList size={15} /> Cómo medir
          </Link>
        </div>
      </header>

      {params.error && <div className="form-error">{params.error}</div>}

      <MeasureStudio defaultModality={modality} />
    </div>
  );
}
