import { z } from 'zod';

/**
 * El dueño inicia sesión con un usuario. Supabase exige un correo, así que se usa uno interno
 * que nunca recibe mensajes. La app del dueño y el panel comparten esta regla.
 */
export const OWNER_EMAIL_DOMAIN = 'duenos.haycerca.app';

export const ownerUsernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]{3,30}$/, 'Usa de 3 a 30 letras minúsculas o números, sin espacios ni acentos');

export function usernameToEmail(username: string): string {
  return `${ownerUsernameSchema.parse(username)}@${OWNER_EMAIL_DOMAIN}`;
}

/** Devuelve el usuario si el correo es de un dueño; si no, null. */
export function emailToUsername(email: string): string | null {
  const suffix = `@${OWNER_EMAIL_DOMAIN}`;
  const normalized = email.trim().toLowerCase();
  return normalized.endsWith(suffix) ? normalized.slice(0, -suffix.length) : null;
}
