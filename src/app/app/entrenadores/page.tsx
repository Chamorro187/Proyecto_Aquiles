import Link from "next/link";
import { BadgeCheck, Search, SlidersHorizontal, X } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { listTrainers } from "@/lib/data";
import { TrainerCard } from "@/components/trainer-card";
import { getT } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("Entrenadores") };
}

export default async function AppTrainersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; disciplina?: string; nivel?: string; max?: string }>;
}) {
  const { t } = await getT();
  await requireUser("/app/entrenadores");
  const params = await searchParams;
  const trainers = await listTrainers();
  const specialties = [...new Set(trainers.flatMap((trainer) => trainer.specialties))].sort();
  const levels = [...new Set(trainers.map((trainer) => trainer.level))].sort();

  const query = (params.q ?? "").toLowerCase().trim();
  const filtered = trainers.filter((trainer) => {
    if (query) {
      const haystack = `${trainer.displayName} ${trainer.federation} ${trainer.specialties.join(" ")}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    if (params.disciplina && !trainer.specialties.includes(params.disciplina)) return false;
    if (params.nivel && trainer.level !== params.nivel && trainer.level !== "Todos") return false;
    if (params.max && trainer.priceCents > Number(params.max) * 100) return false;
    return true;
  });
  const hasFilters = Boolean(params.q || params.disciplina || params.nivel || params.max);

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Marketplace</p>
          <h1>{t("Entrenadores certificados.")}</h1>
          <p className="page-sub">
            {t(
              "Todos los perfiles pasan por revisión de certificación federativa. Reserva, paga y valora la sesión desde tu panel.",
            )}
          </p>
        </div>
        <div className="page-actions">
          <Link href="/app/reservas" className="btn btn-outline">
            {t("Mis reservas")}
          </Link>
          <Link href="/entrenadores" className="btn btn-ghost">
            {t("Ver web pública")}
          </Link>
        </div>
      </header>

      <form className="filter-bar" method="get">
        <div className="filter-search">
          <Search size={17} />
          <input
            type="search"
            name="q"
            defaultValue={params.q ?? ""}
            placeholder={t("Nombre, federación o especialidad")}
            aria-label={t("Buscar entrenador")}
          />
        </div>
        <label className="filter-field">
          <span>{t("Especialidad")}</span>
          <select name="disciplina" defaultValue={params.disciplina ?? ""}>
            <option value="">{t("Todas")}</option>
            {specialties.map((item) => (
              <option key={item} value={item}>
                {t(item)}
              </option>
            ))}
          </select>
        </label>
        <label className="filter-field">
          <span>{t("Nivel")}</span>
          <select name="nivel" defaultValue={params.nivel ?? ""}>
            <option value="">{t("Cualquiera")}</option>
            {levels.map((item) => (
              <option key={item} value={item}>
                {t(item)}
              </option>
            ))}
          </select>
        </label>
        <label className="filter-field">
          <span>{t("Precio máx.")}</span>
          <select name="max" defaultValue={params.max ?? ""}>
            <option value="">{t("Sin límite")}</option>
            <option value="40">40 €</option>
            <option value="50">50 €</option>
            <option value="60">60 €</option>
            <option value="75">75 €</option>
          </select>
        </label>
        <button type="submit" className="btn btn-dark">
          <SlidersHorizontal size={15} /> {t("Filtrar")}
        </button>
        {hasFilters && (
          <Link href="/app/entrenadores" className="filter-clear">
            <X size={14} /> {t("Limpiar")}
          </Link>
        )}
      </form>

      <div className="results-head">
        <span>
          <b>{filtered.length}</b> {filtered.length === 1 ? t("entrenador") : t("entrenadores")}
          {hasFilters ? ` ${t("con esos filtros")}` : ` ${t("disponibles")}`}
        </span>
        <span className="tiny muted">{t("Ordenados por valoración")}</span>
      </div>

      {filtered.length ? (
        <div className="trainer-grid trainer-grid-market">
          {filtered.map((trainer) => (
            <TrainerCard key={trainer.id} trainer={trainer} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h3>{t("No hay perfiles que encajen.")}</h3>
          <p>{t("Prueba a quitar un filtro o busca solo por especialidad.")}</p>
          <Link href="/app/entrenadores" className="btn btn-outline">
            {t("Ver todos")}
          </Link>
        </div>
      )}

      <div className="market-note">
        <BadgeCheck size={20} />
        <div>
          <strong>{t("La insignia Verificado no se compra.")}</strong>
          <p>
            {t(
              "El equipo revisa el número de certificación con la federación antes de activar el perfil. Las reseñas se publican solo después de una sesión completada.",
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
