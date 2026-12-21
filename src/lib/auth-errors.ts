import type { Translate } from "./i18n-shared";

// Códigos cortos en la URL para que el mensaje salga en el idioma activo.
const AUTH_ERROR_MESSAGES: Record<string, string> = {
  google_no_configurado: "El acceso con Google no está disponible todavía",
  google_cancelado: "Has cancelado el acceso con Google",
  google_sin_codigo: "Google no ha devuelto el código de acceso",
  google_estado: "La sesión de Google ha caducado. Inténtalo otra vez",
  google_cambio: "No se pudo validar la cuenta con Google",
  google_token: "La cuenta de Google no es válida",
  google_error: "No se pudo completar el acceso con Google. Inténtalo de nuevo",
  google_sesion: "No se pudo iniciar sesión con Google. Inténtalo de nuevo",
  google_cuenta_existente:
    "Ese correo ya tiene una cuenta con contraseña. Entra con tu correo y contraseña",
  cuenta_no_entrenador: "Esta cuenta no es de entrenador. Entra como jugador.",
};

export function authErrorMessage(value: string | undefined, t: Translate): string {
  if (!value) return "";
  const message = AUTH_ERROR_MESSAGES[value];
  return message ? t(message) : value;
}
