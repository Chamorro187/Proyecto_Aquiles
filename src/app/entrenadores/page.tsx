import Link from "next/link";
import { BadgeCheck, Search, SlidersHorizontal, X } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TrainerCard } from "@/components/trainer-card";
import { listTrainers } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Entrenadores certificados",
  description:
    "Entrenadores de salto y potencia con certificación federativa revisada. Filtra por disciplina, nivel, idioma y precio.",
};

export default async function TrainersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; disciplina?: string; nivel?: string; idioma?: string; max?: string }>;
}) {
  const params = await searchParams;
  const trainers = await listTrainers();
  const specialties = [...new Set(trainers.flatMap((trainer) => trainer.specialties))].sort();
  const languages = [...new Set(trainers.flatMap((trainer) => trainer.languages))].sort();
  const levels = [...new Set(trainers.map((trainer) => trainer.level))].sort();

  const query = (params.q ?? "").toLowerCase().trim();
  const filtered = trainers.filter((trainer) => {
    if (query) {
      const haystack = `${trainer.displayName} ${trainer.federation} ${trainer.specialties.join(" ")}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    if (params.disciplina && !trainer.specialties.includes(params.disciplina)) return false;
    if (params.nivel && trainer.level !== params.nivel && trainer.level !== "Todos") return false;
    if (params.idioma && !trainer.languages.includes(params.idioma)) return false;
    if (params.max && trainer.priceCents > Number(params.max) * 100) return false;
    return true;
  });

  const hasFilters = Boolean(params.q || params.disciplina || params.nivel || params.idioma || params.max);

  return (
    <>
      <SiteHeader />
      <main>
        <section className="market-hero">
          <div className="shell market-hero-inner">
            <div>
              <p className="eyebrow">Marketplace verificado</p>
              <h1>Encuentra a quien te mire el salto.</h1>
              <p className="lede">
                Entrenadores de atletismo, baloncesto, balonmano y retorno deportivo. Certificación
                revisada por el equipo antes de publicar. Valoraciones solo de sesiones que han
                ocurrido.
              </p>
            </div>
            <div className="market-hero-stat">
              <strong>{trainers.length}</strong>
              <span>perfiles certificados</span>
              <span className="market-verified">
                <BadgeCheck size={15} /> Certificación federativa
              </span>
            </div>
          </div>
        </section>

        <section className="market-body">
          <div className="shell">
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
                <span>Idioma</span>
                <select name="idioma" defaultValue={params.idioma ?? ""}>
                  <option value="">Cualquiera</option>
                  {languages.map((item) => (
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
                <Link href="/entrenadores" className="filter-clear">
                  <X size={14} /> Limpiar
                </Link>
              )}
            </form>

            <div className="results-head">
              <span>
                <b>{filtered.length}</b> {filtered.length === 1 ? "entrenador" : "entrenadores"}
                {hasFilters ? " con esos filtros" : " disponibles"}
              </span>
              <span className="tiny muted">Ordenados por valoración verificada</span>
            </div>

            {filtered.length > 0 ? (
              <div className="trainer-grid trainer-grid-market">
                {filtered.map((trainer) => (
                  <TrainerCard key={trainer.id} trainer={trainer} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h3>No hay perfiles que encajen.</h3>
                <p>Prueba a quitar un filtro o busca solo por especialidad.</p>
                <Link href="/entrenadores" className="btn btn-outline">
                  Ver todos
                </Link>
              </div>
            )}

            <div className="market-note">
              <BadgeCheck size={20} />
              <div>
                <strong>La insignia Verificado no se compra.</strong>
                <p>
                  El equipo revisa el número de certificación con la federación indicada antes de
                  activar el perfil. Si un entrenador pierde la certificación, el perfil se retira.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
