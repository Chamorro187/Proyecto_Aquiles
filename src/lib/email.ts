import "server-only";
import type { Locale } from "./i18n-shared";

const ENDPOINT = "https://api.resend.com/emails";

export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

export function emailFrom(): string {
  return process.env.RESEND_FROM ?? "Aquiles <onboarding@resend.dev>";
}

export async function deliverLoginCode(
  to: string,
  name: string,
  code: string,
  locale: Locale = "es",
): Promise<{ delivered: boolean; error?: string }> {
  if (!emailConfigured()) return { delivered: false, error: "Resend no configurado" };
  const result = await sendLoginCode(to, name, code, locale);
  return result.ok ? { delivered: true } : { delivered: false, error: result.error };
}

export async function deliverRegisterCode(
  to: string,
  name: string,
  code: string,
  locale: Locale = "es",
): Promise<{ delivered: boolean; error?: string }> {
  if (!emailConfigured()) return { delivered: false, error: "Resend no configurado" };
  const result = await sendRegisterCode(to, name, code, locale);
  return result.ok ? { delivered: true } : { delivered: false, error: result.error };
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  const head = local.slice(0, Math.min(2, local.length));
  return `${head}${"•".repeat(Math.max(2, local.length - head.length))}@${domain}`;
}

type Copy = {
  lang: string;
  subject: (code: string) => string;
  heading: string;
  intro: (name: string) => string;
  expiry: string;
  legend: string;
};

const LOGIN_COPY: Record<Locale, Copy> = {
  es: {
    lang: "es",
    subject: (code) => `Aquiles · código ${code}`,
    heading: "Tu código de acceso",
    intro: (name) =>
      `Hola ${escapeHtml(name)}. Para terminar de entrar en Aquiles, escribe este código:`,
    expiry:
      "Caduca en 10 minutos. Si no has intentado entrar, ignora este correo y cambia tu contraseña.",
    legend: "No hay techo. Solo récords.",
  },
  en: {
    lang: "en",
    subject: (code) => `Aquiles · code ${code}`,
    heading: "Your sign-in code",
    intro: (name) =>
      `Hi ${escapeHtml(name)}. To finish signing in to Aquiles, enter this code:`,
    expiry:
      "It expires in 10 minutes. If you were not trying to sign in, ignore this email and change your password.",
    legend: "No ceiling. Only records.",
  },
};

const REGISTER_COPY: Record<Locale, Copy> = {
  es: {
    lang: "es",
    subject: (code) => `Aquiles · verifica tu correo · ${code}`,
    heading: "Verifica tu correo",
    intro: (name) =>
      `Hola ${escapeHtml(name)}. Tu cuenta de Aquiles está casi lista. Escribe este código para confirmar que este correo es tuyo:`,
    expiry:
      "Caduca en 10 minutos. Si no has creado una cuenta en Aquiles, ignora este correo.",
    legend: "No hay techo. Solo récords.",
  },
  en: {
    lang: "en",
    subject: (code) => `Aquiles · verify your email · ${code}`,
    heading: "Verify your email",
    intro: (name) =>
      `Hi ${escapeHtml(name)}. Your Aquiles account is almost ready. Enter this code to confirm this email belongs to you:`,
    expiry:
      "It expires in 10 minutes. If you did not create an Aquiles account, ignore this email.",
    legend: "No ceiling. Only records.",
  },
};

function codeEmailHtml(copy: Copy, name: string, code: string): string {
  return `<!doctype html>
<html lang="${copy.lang}">
  <body style="margin:0;padding:0;background:#f2efe6;font-family:Arial,Helvetica,sans-serif;color:#161510;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2efe6;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#161510;border-radius:14px;overflow:hidden;">
            <tr>
              <td style="padding:26px 28px 8px 28px;">
                <p style="margin:0;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#f26a4f;font-weight:bold;">Aquiles</p>
                <p style="margin:8px 0 0 0;font-size:22px;line-height:1.2;color:#f4f0e6;font-weight:bold;">${copy.heading}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 28px 8px 28px;">
                <p style="margin:0;font-size:14px;line-height:1.6;color:#b9b4a6;">${copy.intro(name)}</p>
                <p style="margin:22px 0;font-family:'Courier New',monospace;font-size:40px;letter-spacing:12px;color:#f4f0e6;font-weight:bold;">${code}</p>
                <p style="margin:0;font-size:13px;line-height:1.6;color:#b9b4a6;">${copy.expiry}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:22px 28px 28px 28px;">
                <p style="margin:0;font-size:12px;color:#7f7a6e;">${copy.legend}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function codeEmailText(copy: Copy, name: string, code: string): string {
  return `${copy.intro(name)} ${code}\n\n${copy.expiry}`;
}

async function sendCode(
  to: string,
  name: string,
  code: string,
  copy: Copy,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { ok: false, error: "RESEND_API_KEY no configurada" };

  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: emailFrom(),
        to: [to],
        subject: copy.subject(code),
        html: codeEmailHtml(copy, name, code),
        text: codeEmailText(copy, name, code),
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      const detail = (await response.text()).slice(0, 240);
      return { ok: false, error: `Resend ${response.status}: ${detail}` };
    }
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Error de red" };
  }
}

export async function sendLoginCode(
  to: string,
  name: string,
  code: string,
  locale: Locale = "es",
): Promise<{ ok: true } | { ok: false; error: string }> {
  return sendCode(to, name, code, LOGIN_COPY[locale] ?? LOGIN_COPY.es);
}

export async function sendRegisterCode(
  to: string,
  name: string,
  code: string,
  locale: Locale = "es",
): Promise<{ ok: true } | { ok: false; error: string }> {
  return sendCode(to, name, code, REGISTER_COPY[locale] ?? REGISTER_COPY.es);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
