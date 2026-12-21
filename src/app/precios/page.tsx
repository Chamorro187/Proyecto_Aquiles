import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  CreditCard,
  Infinity as InfinityIcon,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getCurrentUser, isPro } from "@/lib/auth";
import { listTrainers } from "@/lib/data";
import { startProAction } from "@/app/actions/bookings";
import { euro } from "@/lib/format";
import { getT } from "@/lib/i18n";
import { proPriceCents, stripeEnabled, isDemoMode } from "@/lib/env";
import { PaymentBrands } from "@/components/payment-brands";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return {
    title: t("Precios"),
    description: t(
      "Plan Base gratis con tres análisis al mes. Plan Pro por 9,90 € con análisis ilimitados. Sesiones con entrenadores certificados desde 38 €.",
    ),
  };
}

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { locale, t } = await getT();
  const params = await searchParams;
  const [user, trainers] = await Promise.all([getCurrentUser(), listTrainers()]);
  const pro = isPro(user);
  const price = proPriceCents();
  const cheapest = trainers.reduce(
    (min, trainer) => (trainer.priceCents < min ? trainer.priceCents : min),
    trainers[0]?.priceCents ?? 4500,
  );

  return (
    <>
      <SiteHeader />
      <main>
        <section className="pricing-hero">
          <div className="shell">
            <p className="eyebrow">{t("Precios")}</p>
            <h1>{t("Gratis para medir. Pro para entenderlo todo.")}</h1>
            <p className="lede">
              {t(
                "La medición y el historial no se pagan. El análisis técnico tiene tres usos gratis al mes; Pro los quita del medio. Las sesiones con entrenadores se pagan aparte.",
              )}
            </p>
            {params.error && <div className="form-error pricing-error">{params.error}</div>}
          </div>
        </section>

        <section className="pricing-body">
          <div className="shell pricing-grid">
            <article className="price-card">
              <div className="price-card-head">
                <span className="badge badge-soft">Base</span>
                <span className="price-amount">
                  <b>0 €</b>
                  <small>{t("para siempre")}</small>
                </span>
              </div>
              <p className="price-tagline">{t("Para empezar a medir sin compromiso.")}</p>
              <ul className="price-features">
                <li>
                  <Check size={15} /> {t("Medición de salto ilimitada")}
                </li>
                <li>
                  <Check size={15} /> {t("Historial de intentos y regla digital")}
                </li>
                <li>
                  <Check size={15} /> {t("3 análisis técnicos al mes")}
                </li>
                <li>
                  <Check size={15} /> {t("Biblioteca de lecciones y planes")}
                </li>
                <li>
                  <Check size={15} /> {t("Marketplace de entrenadores")}
                </li>
              </ul>
              {user ? (
                <Link href="/app" className="btn btn-outline btn-lg btn-block">
                  {t("Ir a mi panel")}
                </Link>
              ) : (
                <Link href="/registro?rol=jugador" className="btn btn-outline btn-lg btn-block">
                  {t("Crear cuenta gratis")}
                </Link>
              )}
              <p className="price-note">{t("Sin tarjeta. Sin permanencia.")}</p>
            </article>

            <article className="price-card price-card-pro">
              <div className="price-card-head">
                <span className="badge badge-accent">Pro</span>
                <span className="price-amount">
                  <b>{euro(price, locale)}</b>
                  <small>{t("por 30 días")}</small>
                </span>
              </div>
              <p className="price-tagline">
                {t("Para quien entrena en serio y quiere el cuadro completo.")}
              </p>
              <ul className="price-features">
                <li>
                  <InfinityIcon size={15} /> {t("Análisis técnicos ilimitados")}
                </li>
                <li>
                  <Sparkles size={15} /> {t("Diagnóstico con motor IA y reglas Aquiles")}
                </li>
                <li>
                  <Check size={15} /> {t("Comparativas completas contra tu historial")}
                </li>
                <li>
                  <Check size={15} /> {t("Prioridad en la cola de análisis")}
                </li>
                <li>
                  <ShieldCheck size={15} /> {t("Pago seguro con tarjeta, imagin, Bizum, PayPal o cartera")}
                </li>
              </ul>
              {user ? (
                <form action={startProAction}>
                  <button type="submit" className="btn btn-primary btn-lg btn-block">
                    <CreditCard size={16} /> {pro ? t("Renovar Pro") : t("Activar Pro")}
                  </button>
                </form>
              ) : (
                <Link href="/registro?rol=jugador" className="btn btn-primary btn-lg btn-block">
                  {t("Empezar con Pro")} <ArrowUpRight size={16} />
                </Link>
              )}
              <div className="price-methods">
                <span>{t("Métodos aceptados")}</span>
                <PaymentBrands />
              </div>
              <p className="price-note">
                {isDemoMode() || !stripeEnabled()
                  ? t("Modo demo: pasarela de pago simulada.")
                  : t("Pago único. Sin renovación automática.")}
              </p>
            </article>

            <article className="price-card">
              <div className="price-card-head">
                <span className="badge badge-soft">{t("Sesión")}</span>
                <span className="price-amount">
                  <b>{euro(cheapest, locale)}</b>
                  <small>{t("desde / sesión")}</small>
                </span>
              </div>
              <p className="price-tagline">
                {t("Un entrenador certificado, 60 minutos, un plan claro.")}
              </p>
              <ul className="price-features">
                <li>
                  <Users size={15} /> {t("Entrenadores con certificación revisada")}
                </li>
                <li>
                  <BadgeCheck size={15} /> {t("Revisión del vídeo antes de la sesión")}
                </li>
                <li>
                  <Check size={15} /> {t("Plan de tareas al terminar")}
                </li>
                <li>
                  <Check size={15} /> {t("Reseña de 0 a 5 estrellas después")}
                </li>
                <li>
                  <ShieldCheck size={15} /> {t("Reembolso si el entrenador cancela")}
                </li>
              </ul>
              <Link href="/entrenadores" className="btn btn-outline btn-lg btn-block">
                {t("Ver entrenadores")}
              </Link>
              <p className="price-note">{t("Cada perfil marca su precio. Pago por sesión.")}</p>
            </article>
          </div>

          <div className="shell pricing-faq">
            <div>
              <p className="eyebrow">{t("Dudas frecuentes")}</p>
              <h2>{t("Lo que conviene saber antes de pagar.")}</h2>
            </div>
            <div className="faq-list">
              <details>
                <summary>{t("¿El plan Base caduca?")}</summary>
                <p>
                  {t(
                    "No. El plan Base es gratuito mientras la cuenta exista. Los tres análisis se renuevan cada mes natural.",
                  )}
                </p>
              </details>
              <details>
                <summary>{t("¿Pro se renueva solo?")}</summary>
                <p>
                  {t(
                    "No. Pro es un pago único de {price} por 30 días. Al terminar, vuelve a Base. No hay cobro automático.",
                    { price: euro(price, locale) },
                  )}
                </p>
              </details>
              <details>
                <summary>{t("¿Puedo pedir un reembolso?")}</summary>
                <p>
                  {t(
                    "Si la sesión no se ha realizado por cancelación del entrenador, el importe se devuelve íntegro. Los análisis ya consumidos no se reembolsan.",
                  )}
                </p>
              </details>
              <details>
                <summary>{t("¿Cómo se paga?")}</summary>
                <p>
                  {t(
                    "Con Stripe: tarjeta, imagin, Bizum, PayPal, Apple Pay o Google Pay. Eliges el método en el checkout antes de pagar y Aquiles no guarda datos de tarjeta.",
                  )}
                </p>
              </details>
              <details>
                <summary>{t("¿Con qué datos entrena el análisis?")}</summary>
                <p>
                  {t(
                    "Con la altura, el tiempo de vuelo, la modalidad, tu nivel y las notas del intento. Si hay proveedor de IA configurado, el texto se envía para reescribir el diagnóstico; nunca se comparte con terceros desde la app.",
                  )}
                </p>
              </details>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
