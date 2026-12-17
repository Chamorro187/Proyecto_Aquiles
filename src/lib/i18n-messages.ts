import { common } from "./messages/common";
import { publicPages } from "./messages/public";
import { appPages } from "./messages/app";
import { adminPages } from "./messages/admin";
import { content } from "./messages/content";

// Diccionario inglés. La clave es el texto en español tal y como aparece en la interfaz.
export const EN: Record<string, string> = {
  ...common,
  ...publicPages,
  ...appPages,
  ...adminPages,
  ...content,
};
