import Link from "next/link";
import { BadgeCheck, Search, SlidersHorizontal, X } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TrainerCard } from "@/components/trainer-card";
import { listTrainers } from "@/lib/data";
import { getT } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return {
    title: t("Entrenadores certificados"),
    description: t(
      "Entrenadores de salto y potencia con certificación federativa revisada. Filtra por disciplina, nivel, idioma y precio.",
    ),
  };
}

export default async function TrainersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; disciplina?: string; nivel?: string; idioma?: string; max?: string }>;
}) {
  const { t } = await getT();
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
              <p className="eyebrow">{t("Marketplace verificado")}</p>
              <h1>{t("Encuentra a quien te mire el salto.")}</h1>
              <p className="lede">
                {t(
                  "Entrenadores de atletismo, baloncesto, balonmano y retorno deportivo. Certificación revisada por el equipo antes de publicar. Valoraciones solo de sesiones que han ocurrido.",
                )}
              </p>
            </div>
            <div className="market-hero-stat">
              <strong>{trainers.length}</strong>
              <span>{t("perfiles certificados")}</span>
              <span className="market-verified">
                <BadgeCheck size={15} /> {t("Certificación federativa")}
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
                <span>{t("Idioma")}</span>
                <select name="idioma" defaultValue={params.idioma ?? ""}>
                  <option value="">{t("Cualquiera")}</option>
                  {languages.map((item) => (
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
                <Link href="/entrenadores" className="filter-clear">
                  <X size={14} /> {t("Limpiar")}
                </Link>
              )}
            </form>

            <div className="results-head">
              <span>
                <b>{filtered.length}</b>{" "}
                {filtered.length === 1 ? t("entrenador") : t("entrenadores")}
                {hasFilters ? ` ${t("con esos filtros")}` : ` ${t("disponibles")}`}
              </span>
              <span className="tiny muted">{t("Ordenados por valoración verificada")}</span>
            </div>

            {filtered.length > 0 ? (
              <div className="trainer-grid trainer-grid-market">
                {filtered.map((trainer) => (
                  <TrainerCard key={trainer.id} trainer={trainer} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h3>{t("No hay perfiles que encajen.")}</h3>
                <p>{t("Prueba a quitar un filtro o busca solo por especialidad.")}</p>
                <Link href="/entrenadores" className="btn btn-outline">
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
                    "El equipo revisa el número de certificación con la federación indicada antes de activar el perfil. Si un entrenador pierde la certificación, el perfil se retira.",
                  )}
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
