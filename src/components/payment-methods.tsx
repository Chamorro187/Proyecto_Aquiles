"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CreditCard,
  Landmark,
  LockKeyhole,
  ShieldCheck,
  Smartphone,
  Wallet,
} from "lucide-react";
import { demoPayAction } from "@/app/actions/bookings";
import {
  DEFAULT_PAYMENT_METHOD,
  PAYMENT_METHODS,
  isPaymentMethodId,
  methodNeedsCardData,
  paymentMethodInfo,
  type PaymentMethodId,
} from "@/lib/payments";
import { PaymentBrand } from "./payment-brands";
import { useI18n } from "./i18n-provider";

const STORAGE_KEY = "aq_pay_method";

function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

function formatCard(value: string): string {
  return digitsOnly(value)
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(value: string): string {
  const clean = digitsOnly(value).slice(0, 4);
  return clean.length > 2 ? `${clean.slice(0, 2)}/${clean.slice(2)}` : clean;
}

function expiryIsValid(value: string): boolean {
  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(value);
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  // El primer día del mes siguiente: la tarjeta vale hasta el último día de su mes.
  return new Date(year, month, 1).getTime() > Date.now();
}

function readSavedMethod(): PaymentMethodId | null {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return isPaymentMethodId(saved) ? saved : null;
  } catch {
    return null;
  }
}

function rememberMethod(method: PaymentMethodId) {
  try {
    window.localStorage.setItem(STORAGE_KEY, method);
  } catch {
    // Sin almacenamiento local (modo privado estricto): solo afecta a la preferencia visual.
  }
}

export function PaymentMethods({
  orderId,
  amountLabel,
  stripe,
  summary,
}: {
  orderId: string;
  amountLabel: string;
  stripe: boolean;
  summary: ReactNode;
}) {
  const { t } = useI18n();
  const formRef = useRef<HTMLFormElement>(null);
  const [method, setMethod] = useState<PaymentMethodId>(DEFAULT_PAYMENT_METHOD);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");

  // Campos de la simulación demo. Nunca se envían al servidor: solo los últimos 4 dígitos.
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [bizumPhone, setBizumPhone] = useState("");
  const [bizumAccepted, setBizumAccepted] = useState(false);
  const [paypalEmail, setPaypalEmail] = useState("");

  useEffect(() => {
    const saved = readSavedMethod();
    if (saved) setMethod(saved);
  }, []);

  function selectMethod(next: PaymentMethodId) {
    setMethod(next);
    setError("");
  }

  function detailFor(id: PaymentMethodId): string {
    if (methodNeedsCardData(id)) return digitsOnly(cardNumber).slice(-4);
    if (id === "bizum") return digitsOnly(bizumPhone).slice(-4);
    return id;
  }

  function validate(): string {
    if (methodNeedsCardData(method)) {
      if (digitsOnly(cardNumber).length < 15) return t("El número de tarjeta no es válido.");
      if (cardName.trim().length < 3) return t("Escribe el titular de la tarjeta.");
      if (!expiryIsValid(cardExpiry)) return t("La fecha de caducidad no es válida.");
      if (digitsOnly(cardCvc).length < 3) return t("El CVC no es válido.");
    }
    if (method === "bizum") {
      const phone = digitsOnly(bizumPhone);
      if (!/^[67]\d{8}$/.test(phone)) return t("Escribe un móvil español de 9 cifras.");
      if (!bizumAccepted) return t("Acepta la solicitud de Bizum para continuar.");
    }
    if (method === "paypal") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(paypalEmail.trim())) {
        return t("Escribe el correo de tu cuenta PayPal.");
      }
    }
    return "";
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (stripe) {
      event.preventDefault();
      return;
    }
    const message = validate();
    if (message) {
      event.preventDefault();
      setError(message);
      return;
    }
    setError("");
    if (remember) rememberMethod(method);
  }

  const selected = paymentMethodInfo(method);
  const stripeHref = `/api/stripe/checkout?order=${encodeURIComponent(orderId)}&method=${method}`;

  const demoButtonLabel =
    method === "bizum"
      ? t("Simular aprobación en Bizum")
      : method === "paypal"
        ? t("Continuar con PayPal")
        : method === "wallet"
          ? t("Pagar con la cartera")
          : t("Pagar {amount}", { amount: amountLabel });

  return (
    <div className="pay-checkout-grid">
      <div className="pay-checkout-main">
        <form id="checkout-form" ref={formRef} action={demoPayAction} onSubmit={handleSubmit}>
          <input type="hidden" name="orderId" value={orderId} />
          <input type="hidden" name="method" value={method} />
          <input type="hidden" name="detail" value={detailFor(method)} />

          <div className="pay-methods" role="radiogroup" aria-label={t("Método de pago")}>
            <div className="pay-step-head">
              <span className="pay-step-number" aria-hidden="true">
                1
              </span>
              <div>
                <h2>{t("Método de pago")}</h2>
                <p>{t("Elige cómo quieres pagar. Puedes cambiarlo antes de confirmar.")}</p>
              </div>
            </div>

            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}

            {PAYMENT_METHODS.map((item) => {
              const active = method === item.id;
              const Icon =
                item.kind === "bizum"
                  ? Smartphone
                  : item.kind === "paypal"
                    ? Landmark
                    : item.kind === "wallet"
                      ? Wallet
                      : CreditCard;
              return (
                <div key={item.id} className={`pay-method${active ? " is-active" : ""}`}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className="pay-method-head"
                    onClick={() => selectMethod(item.id)}
                  >
                    <span className="pay-radio" aria-hidden="true" />
                    <span className="pay-method-icon" aria-hidden="true">
                      <Icon size={18} />
                    </span>
                    <span className="pay-method-copy">
                      <strong>{t(item.label)}</strong>
                      <small>{t(item.description)}</small>
                    </span>
                    <span className="pay-brands">
                      {item.brands.map((brand) => (
                        <PaymentBrand key={brand} brand={brand} />
                      ))}
                    </span>
                  </button>

                  {active && (
                    <div className="pay-method-body">
                      {stripe ? (
                        <p className="pay-stripe-note">
                          <LockKeyhole size={14} />{" "}
                          {item.id === "bizum"
                            ? t(
                                "Stripe te pedirá el móvil asociado a Bizum y enviará la solicitud a tu app para confirmar el importe.",
                              )
                            : item.id === "paypal"
                              ? t(
                                  "Te llevamos a PayPal para iniciar sesión y aprobar el importe. Al terminar vuelves a Aquiles.",
                                )
                              : item.id === "wallet"
                                ? t(
                                    "Apple Pay y Google Pay aparecen en Stripe Checkout cuando el dispositivo y el navegador los admiten.",
                                  )
                                : t(
                                    "Al continuar se abre Stripe Checkout para introducir la tarjeta de forma segura. Aquiles no ve ni guarda los datos.",
                                  )}
                        </p>
                      ) : methodNeedsCardData(item.id) ? (
                        <>
                          {item.id === "imagin" && (
                            <div className="pay-method-callout">
                              <Smartphone size={15} />
                              <span>
                                {t(
                                  "Tarjeta imagin: si tu banco lo pide, confirma el pago en la app de imagin. En la simulación se aprueba al instante.",
                                )}
                              </span>
                            </div>
                          )}
                          <div className="pay-card-form">
                            <label className="field pay-field-wide">
                              <span>{t("Número de tarjeta")}</span>
                              <input
                                type="text"
                                inputMode="numeric"
                                autoComplete="cc-number"
                                placeholder="4242 4242 4242 4242"
                                value={cardNumber}
                                onChange={(event) => setCardNumber(formatCard(event.target.value))}
                              />
                            </label>
                            <label className="field pay-field-wide">
                              <span>{t("Titular")}</span>
                              <input
                                type="text"
                                autoComplete="cc-name"
                                placeholder={t("Como aparece en la tarjeta")}
                                value={cardName}
                                onChange={(event) => setCardName(event.target.value)}
                              />
                            </label>
                            <label className="field">
                              <span>{t("Caducidad")}</span>
                              <input
                                type="text"
                                inputMode="numeric"
                                autoComplete="cc-exp"
                                placeholder="MM/AA"
                                maxLength={5}
                                value={cardExpiry}
                                onChange={(event) => setCardExpiry(formatExpiry(event.target.value))}
                              />
                            </label>
                            <label className="field">
                              <span>CVC</span>
                              <input
                                type="text"
                                inputMode="numeric"
                                autoComplete="cc-csc"
                                placeholder="123"
                                maxLength={4}
                                value={cardCvc}
                                onChange={(event) => setCardCvc(digitsOnly(event.target.value).slice(0, 4))}
                              />
                            </label>
                          </div>
                          <p className="pay-demo-hint">
                            {t(
                              "Simulación: no se cobra. Puedes usar 4242 4242 4242 4242 con cualquier fecha futura y CVC de 3 cifras.",
                            )}
                          </p>
                        </>
                      ) : item.id === "bizum" ? (
                        <>
                          <label className="field">
                            <span>{t("Móvil asociado a Bizum")}</span>
                            <input
                              type="tel"
                              inputMode="tel"
                              autoComplete="tel"
                              placeholder="612 345 678"
                              value={bizumPhone}
                              onChange={(event) => setBizumPhone(event.target.value)}
                            />
                          </label>
                          <label className="checkbox">
                            <input
                              type="checkbox"
                              checked={bizumAccepted}
                              onChange={(event) => setBizumAccepted(event.target.checked)}
                            />
                            <span>
                              {t(
                                "Acepto recibir la solicitud de Bizum en mi app y confirmar el importe para completar el pago.",
                              )}
                            </span>
                          </label>
                          <p className="pay-demo-hint">
                            {t(
                              "Simulación: al confirmar se simula la aprobación en tu app Bizum sin cargo real.",
                            )}
                          </p>
                        </>
                      ) : item.id === "paypal" ? (
                        <>
                          <label className="field">
                            <span>{t("Correo de tu cuenta PayPal")}</span>
                            <input
                              type="email"
                              autoComplete="email"
                              placeholder="tu@paypal.com"
                              value={paypalEmail}
                              onChange={(event) => setPaypalEmail(event.target.value)}
                            />
                          </label>
                          <p className="pay-demo-hint">
                            {t(
                              "Simulación: no se abre PayPal de verdad. Al confirmar se marca el pedido como pagado.",
                            )}
                          </p>
                        </>
                      ) : (
                        <>
                          <div className="pay-wallet-buttons" aria-hidden="true">
                            <span className="pay-wallet-apple">Apple Pay</span>
                            <span className="pay-wallet-google">G Pay</span>
                          </div>
                          <p className="pay-demo-hint">
                            {t(
                              "Simulación: se usa la cartera del dispositivo como método de prueba sin cargo real.",
                            )}
                          </p>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <label className="checkbox pay-remember">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
            />
            <span>{t("Recordar este método de pago en este dispositivo")}</span>
          </label>
        </form>

        <div className="pay-security">
          <span>
            <ShieldCheck size={15} /> {t("Pago cifrado y protegido")}
          </span>
          <span>
            <LockKeyhole size={15} /> {t("Aquiles no guarda los datos de tu tarjeta")}
          </span>
          <span>
            <BadgeCheck size={15} /> {t("Reembolso si el entrenador cancela")}
          </span>
        </div>
      </div>

      <aside className="pay-order-card">
        {summary}

        <div className="pay-order-action">
          {stripe ? (
            <a
              href={stripeHref}
              className="btn btn-primary btn-lg btn-block pay-submit"
              onClick={() => {
                if (remember) rememberMethod(method);
              }}
            >
              <LockKeyhole size={16} />{" "}
              {t("Continuar con {method}", { method: t(selected.label) })}
            </a>
          ) : (
            <button type="submit" form="checkout-form" className="btn btn-primary btn-lg btn-block pay-submit">
              <LockKeyhole size={16} /> {demoButtonLabel} <ArrowRight size={16} />
            </button>
          )}
          <p className="pay-order-note">
            {stripe
              ? t("Te llevamos a Stripe para completar el pago con {method}.", {
                  method: t(selected.label),
                })
              : t("Modo demo: no se realiza ningún cargo real.")}
          </p>
        </div>

        <ul className="pay-order-perks">
          <li>
            <Check size={14} /> {t("Acceso inmediato tras confirmar el pago.")}
          </li>
          <li>
            <Check size={14} /> {t("Puedes retomar el pago más tarde desde tu panel.")}
          </li>
        </ul>
      </aside>
    </div>
  );
}
