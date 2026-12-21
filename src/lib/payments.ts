// Catálogo de métodos de pago compartido por servidor y cliente.
// La clave de cada texto es el original en español; las traducciones viven en messages/.

export type PaymentMethodId = "card" | "imagin" | "bizum" | "paypal" | "wallet";

export type PaymentMethodKind = "card" | "bizum" | "paypal" | "wallet";

/** Tipos que acepta Stripe Checkout en la versión de API del SDK instalado. */
export type StripePaymentType = "card" | "bizum" | "paypal";

export type PaymentBrand =
  | "visa"
  | "mastercard"
  | "amex"
  | "imagin"
  | "bizum"
  | "paypal"
  | "applepay"
  | "googlepay";

export type PaymentMethodInfo = {
  id: PaymentMethodId;
  label: string;
  description: string;
  /** Tipos que se envían a Stripe Checkout. imagin y las carteras van como card. */
  stripeTypes: StripePaymentType[];
  kind: PaymentMethodKind;
  brands: PaymentBrand[];
};

export const PAYMENT_METHODS: PaymentMethodInfo[] = [
  {
    id: "card",
    label: "Tarjeta de crédito o débito",
    description: "Visa, Mastercard y American Express. Pago protegido con verificación bancaria.",
    stripeTypes: ["card"],
    kind: "card",
    brands: ["visa", "mastercard", "amex"],
  },
  {
    id: "imagin",
    label: "imagin",
    description: "Tarjeta imagin o confirmación del pago en la app de imagin (CaixaBank).",
    stripeTypes: ["card"],
    kind: "card",
    brands: ["imagin"],
  },
  {
    id: "bizum",
    label: "Bizum",
    description: "Recibirás una solicitud en tu app Bizum para aprobar el importe.",
    stripeTypes: ["bizum"],
    kind: "bizum",
    brands: ["bizum"],
  },
  {
    id: "paypal",
    label: "PayPal",
    description: "Paga con tu saldo PayPal o con la tarjeta vinculada a tu cuenta.",
    stripeTypes: ["paypal"],
    kind: "paypal",
    brands: ["paypal"],
  },
  {
    id: "wallet",
    label: "Apple Pay o Google Pay",
    description: "Pago exprés con la cartera de tu móvil u ordenador.",
    stripeTypes: ["card"],
    kind: "wallet",
    brands: ["applepay", "googlepay"],
  },
];

export const DEFAULT_PAYMENT_METHOD: PaymentMethodId = "card";

export function isPaymentMethodId(value: unknown): value is PaymentMethodId {
  return typeof value === "string" && PAYMENT_METHODS.some((method) => method.id === value);
}

export function paymentMethodInfo(id: PaymentMethodId): PaymentMethodInfo {
  return PAYMENT_METHODS.find((method) => method.id === id) ?? PAYMENT_METHODS[0];
}

const METHOD_REFERENCE = /^(?:demo|stripe)_(card|imagin|bizum|paypal|wallet)_/;

/** Extrae el método de una referencia tipo demo_bizum_… o stripe_card_…. */
export function paymentMethodFromReference(
  reference: string | null | undefined,
): PaymentMethodId | null {
  if (!reference) return null;
  const match = METHOD_REFERENCE.exec(reference);
  return match && isPaymentMethodId(match[1]) ? match[1] : null;
}

/** Referencia de un pago simulado. Solo guarda método y últimos dígitos, nunca la tarjeta completa. */
export function buildDemoReference(
  method: PaymentMethodId,
  detail: string,
  orderId: string,
): string {
  const clean = detail.replace(/[^a-zA-Z0-9]/g, "").slice(-6);
  return `demo_${method}_${clean || orderId.slice(0, 6)}_${orderId.slice(0, 8)}`;
}

/** Referencia de una sesión de Stripe con el método elegido en el checkout de Aquiles. */
export function buildStripeReference(method: PaymentMethodId, sessionId: string): string {
  return `stripe_${method}_${sessionId}`;
}

/** Métodos que necesitan datos del titular en el formulario simulado. */
export function methodNeedsCardData(method: PaymentMethodId): boolean {
  return method === "card" || method === "imagin";
}
