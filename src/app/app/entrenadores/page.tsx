import Link from "next/link";
import { BadgeCheck, Search, SlidersHorizontal, X } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { listTrainers } from "@/lib/data";
import { TrainerCard } from "@/components/trainer-card";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Entrenadores",
};

export default async function AppTrainersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; disciplina?: string; nivel?: string; max?: string }>;
}) {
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
          <h1>Entrenadores certificados.</h1>
          <p className="page-sub">
            Todos los perfiles pasan por revisión de certificación federativa. Reserva, paga y
            valora la sesión desde tu panel.
          </p>
        </div>
        <div className="page-actions">
          <Link href="/app/reservas" className="btn btn-outline">
            Mis reservas
          </Link>
          <Link href="/entrenadores" className="btn btn-ghost">
            Ver web pública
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
            placeholder="Nombre, federación o especialidad"
            aria-label="Buscar entrenador"
          />
        </div>
        <label className="filter-field">
          <span>Especialidad</span>
          <select name="disciplina" defaultValue={params.disciplina ?? ""}>
            <option value="">Todas</option>
            {specialties.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="filter-field">
          <span>Nivel</span>
          <select name="nivel" defaultValue={params.nivel ?? ""}>
            <option value="">Cualquiera</option>
            {levels.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="filter-field">
          <span>Precio máx.</span>
          <select name="max" defaultValue={params.max ?? ""}>
            <option value="">Sin límite</option>
            <option value="40">40 €</option>
            <option value="50">50 €</option>
            <option value="60">60 €</option>
            <option value="75">75 €</option>
          </select>
        </label>
        <button type="submit" className="btn btn-dark">
          <SlidersHorizontal size={15} /> Filtrar
        </button>
        {hasFilters && (
          <Link href="/app/entrenadores" className="filter-clear">
            <X size={14} /> Limpiar
          </Link>
        )}
      </form>

      <div className="results-head">
        <span>
          <b>{filtered.length}</b> {filtered.length === 1 ? "entrenador" : "entrenadores"}
          {hasFilters ? " con esos filtros" : " disponibles"}
        </span>
        <span className="tiny muted">Ordenados por valoración</span>
      </div>

      {filtered.length ? (
        <div className="trainer-grid trainer-grid-market">
          {filtered.map((trainer) => (
            <TrainerCard key={trainer.id} trainer={trainer} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h3>No hay perfiles que encajen.</h3>
          <p>Prueba a quitar un filtro o busca solo por especialidad.</p>
          <Link href="/app/entrenadores" className="btn btn-outline">
            Ver todos
          </Link>
        </div>
      )}

      <div className="market-note">
        <BadgeCheck size={20} />
        <div>
          <strong>La insignia Verificado no se compra.</strong>
          <p>
            El equipo revisa el número de certificación con la federación antes de activar el
            perfil. Las reseñas se publican solo después de una sesión completada.
          </p>
        </div>
      </div>
    </div>
  );
}
