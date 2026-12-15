import "server-only";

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
): Promise<{ delivered: boolean; error?: string }> {
  if (!emailConfigured()) return { delivered: false, error: "Resend no configurado" };
  const result = await sendLoginCode(to, name, code);
  return result.ok ? { delivered: true } : { delivered: false, error: result.error };
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  const head = local.slice(0, Math.min(2, local.length));
  return `${head}${"•".repeat(Math.max(2, local.length - head.length))}@${domain}`;
}

export async function sendLoginCode(
  to: string,
  name: string,
  code: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { ok: false, error: "RESEND_API_KEY no configurada" };

  const html = `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:0;background:#f2efe6;font-family:Arial,Helvetica,sans-serif;color:#161510;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2efe6;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#161510;border-radius:14px;overflow:hidden;">
            <tr>
              <td style="padding:26px 28px 8px 28px;">
                <p style="margin:0;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#f26a4f;font-weight:bold;">Aquiles</p>
                <p style="margin:8px 0 0 0;font-size:22px;line-height:1.2;color:#f4f0e6;font-weight:bold;">Tu código de acceso</p>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 28px 8px 28px;">
                <p style="margin:0;font-size:14px;line-height:1.6;color:#b9b4a6;">Hola ${escapeHtml(name)}. Para terminar de entrar en Aquiles, escribe este código:</p>
                <p style="margin:22px 0;font-family:'Courier New',monospace;font-size:40px;letter-spacing:12px;color:#f4f0e6;font-weight:bold;">${code}</p>
                <p style="margin:0;font-size:13px;line-height:1.6;color:#b9b4a6;">Caduca en 10 minutos. Si no has intentado entrar, ignora este correo y cambia tu contraseña.</p>
              </td>
            </tr>
            <tr>
              <td style="padding:22px 28px 28px 28px;">
                <p style="margin:0;font-size:12px;color:#7f7a6e;">No hay techo. Solo récords.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = `Tu código de acceso a Aquiles: ${code}\n\nCaduca en 10 minutos. Si no has intentado entrar, ignora este correo.`;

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
        subject: `Aquiles · código ${code}`,
        html,
        text,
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

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
