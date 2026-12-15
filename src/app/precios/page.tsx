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
import { proPriceCents, stripeEnabled, isDemoMode } from "@/lib/env";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Precios",
  description:
    "Plan Base gratis con tres análisis al mes. Plan Pro por 9,90 € con análisis ilimitados. Sesiones con entrenadores certificados desde 38 €.",
};

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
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
            <p className="eyebrow">Precios</p>
            <h1>Gratis para medir. Pro para entenderlo todo.</h1>
            <p className="lede">
              La medición y el historial no se pagan. El análisis técnico tiene tres usos gratis al
              mes; Pro los quita del medio. Las sesiones con entrenadores se pagan aparte.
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
                  <small>para siempre</small>
                </span>
              </div>
              <p className="price-tagline">Para empezar a medir sin compromiso.</p>
              <ul className="price-features">
                <li>
                  <Check size={15} /> Medición de salto ilimitada
                </li>
                <li>
                  <Check size={15} /> Historial de intentos y regla digital
                </li>
                <li>
                  <Check size={15} /> 3 análisis técnicos al mes
                </li>
                <li>
                  <Check size={15} /> Biblioteca de lecciones y planes
                </li>
                <li>
                  <Check size={15} /> Marketplace de entrenadores
                </li>
              </ul>
              {user ? (
                <Link href="/app" className="btn btn-outline btn-lg btn-block">
                  Ir a mi panel
                </Link>
              ) : (
                <Link href="/registro" className="btn btn-outline btn-lg btn-block">
                  Crear cuenta gratis
                </Link>
              )}
              <p className="price-note">Sin tarjeta. Sin permanencia.</p>
            </article>

            <article className="price-card price-card-pro">
              <div className="price-card-head">
                <span className="badge badge-accent">Pro</span>
                <span className="price-amount">
                  <b>{euro(price)}</b>
                  <small>por 30 días</small>
                </span>
              </div>
              <p className="price-tagline">Para quien entrena en serio y quiere el cuadro completo.</p>
              <ul className="price-features">
                <li>
                  <InfinityIcon size={15} /> Análisis técnicos ilimitados
                </li>
                <li>
                  <Sparkles size={15} /> Diagnóstico con motor IA y reglas Aquiles
                </li>
                <li>
                  <Check size={15} /> Comparativas completas contra tu historial
                </li>
                <li>
                  <Check size={15} /> Prioridad en la cola de análisis
                </li>
                <li>
                  <ShieldCheck size={15} /> Pago seguro con Stripe
                </li>
              </ul>
              {user ? (
                <form action={startProAction}>
                  <button type="submit" className="btn btn-primary btn-lg btn-block">
                    <CreditCard size={16} /> {pro ? "Renovar Pro" : "Activar Pro"}
                  </button>
                </form>
              ) : (
                <Link href="/registro" className="btn btn-primary btn-lg btn-block">
                  Empezar con Pro <ArrowUpRight size={16} />
                </Link>
              )}
              <p className="price-note">
                {isDemoMode() || !stripeEnabled()
                  ? "Modo demo: pasarela de pago simulada."
                  : "Pago único. Sin renovación automática."}
              </p>
            </article>

            <article className="price-card">
              <div className="price-card-head">
                <span className="badge badge-soft">Sesión</span>
                <span className="price-amount">
                  <b>{euro(cheapest)}</b>
                  <small>desde / sesión</small>
                </span>
              </div>
              <p className="price-tagline">Un entrenador certificado, 60 minutos, un plan claro.</p>
              <ul className="price-features">
                <li>
                  <Users size={15} /> Entrenadores con certificación revisada
                </li>
                <li>
                  <BadgeCheck size={15} /> Revisión del vídeo antes de la sesión
                </li>
                <li>
                  <Check size={15} /> Plan de tareas al terminar
                </li>
                <li>
                  <Check size={15} /> Reseña de 0 a 5 estrellas después
                </li>
                <li>
                  <ShieldCheck size={15} /> Reembolso si el entrenador cancela
                </li>
              </ul>
              <Link href="/entrenadores" className="btn btn-outline btn-lg btn-block">
                Ver entrenadores
              </Link>
              <p className="price-note">Cada perfil marca su precio. Pago por sesión.</p>
            </article>
          </div>

          <div className="shell pricing-faq">
            <div>
              <p className="eyebrow">Dudas frecuentes</p>
              <h2>Lo que conviene saber antes de pagar.</h2>
            </div>
            <div className="faq-list">
              <details>
                <summary>¿El plan Base caduca?</summary>
                <p>
                  No. El plan Base es gratuito mientras la cuenta exista. Los tres análisis se
                  renuevan cada mes natural.
                </p>
              </details>
              <details>
                <summary>¿Pro se renueva solo?</summary>
                <p>
                  No. Pro es un pago único de {euro(price)} por 30 días. Al terminar, vuelve a Base.
                  No hay cobro automático.
                </p>
              </details>
              <details>
                <summary>¿Puedo pedir un reembolso?</summary>
                <p>
                  Si la sesión no se ha realizado por cancelación del entrenador, el importe se
                  devuelve íntegro. Los análisis ya consumidos no se reembolsan.
                </p>
              </details>
              <details>
                <summary>¿Cómo se paga?</summary>
                <p>
                  Con Stripe: tarjeta, Apple Pay o Google Pay según el dispositivo. Aquiles no guarda
                  datos de tarjeta.
                </p>
              </details>
              <details>
                <summary>¿Con qué datos entrena el análisis?</summary>
                <p>
                  Con la altura, el tiempo de vuelo, la modalidad, tu nivel y las notas del intento.
                  Si hay proveedor de IA configurado, el texto se envía para reescribir el
                  diagnóstico; nunca se comparte con terceros desde la app.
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
