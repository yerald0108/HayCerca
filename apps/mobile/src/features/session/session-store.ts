import { ownerUsernameSchema, usernameToEmail } from '@haycerca/shared';
import { createStore } from 'zustand/vanilla';

import { classifyError } from '../../lib/classify-error';

export type SessionUser = { userId: string; username: string };

/** Lo que la app necesita para entrar y salir; en las pruebas se reemplaza por una versión falsa. */
export type AuthApi = {
  signIn(email: string, password: string): Promise<{ userId: string }>;
  signOut(): Promise<void>;
};

/**
 * Recuerda en el teléfono (cifrado) quién tiene la sesión abierta. Gracias a esto la app abre
 * directo sin internet; si la sesión ya no vale, el primer envío al servidor lo descubre.
 */
export type SessionMarker = {
  read(): Promise<SessionUser | null>;
  write(user: SessionUser): Promise<void>;
  clear(): Promise<void>;
};

export type SessionState = {
  status: 'cargando' | 'sin_sesion' | 'con_sesion';
  user: SessionUser | null;
  /** Mensaje para mostrar en la pantalla de entrada (por ejemplo, sesión vencida). */
  notice: string | null;
};

export type SignInResult = { ok: true } | { ok: false; message: string };

export type SessionActions = {
  restore(): Promise<void>;
  signIn(username: string, password: string): Promise<SignInResult>;
  /** Cierra la sesión en este teléfono; funciona sin internet. */
  signOut(): Promise<void>;
  /** La sesión dejó de valer: se vuelve a pedir la contraseña. */
  expire(message: string): Promise<void>;
  clearNotice(): void;
};

export const SIGN_IN_MESSAGES = {
  wrongCredentials: 'Usuario o contraseña incorrectos.',
  offline: 'No hay conexión. La primera vez que entras necesitas internet.',
  generic: 'No se pudo entrar. Inténtalo de nuevo.',
} as const;

export function signInErrorMessage(error: unknown): string {
  if (classifyError(error) === 'sin_conexion') return SIGN_IN_MESSAGES.offline;
  const e = (typeof error === 'object' && error !== null ? error : {}) as Record<string, unknown>;
  const message = typeof e.message === 'string' ? e.message : '';
  if (e.code === 'invalid_credentials' || /invalid login credentials/i.test(message)) {
    return SIGN_IN_MESSAGES.wrongCredentials;
  }
  return SIGN_IN_MESSAGES.generic;
}

export function createSessionStore(deps: { auth: AuthApi; marker: SessionMarker }) {
  const { auth, marker } = deps;

  return createStore<SessionState & SessionActions>((set) => ({
    status: 'cargando',
    user: null,
    notice: null,

    async restore() {
      try {
        const user = await marker.read();
        set(user ? { status: 'con_sesion', user } : { status: 'sin_sesion', user: null });
      } catch {
        set({ status: 'sin_sesion', user: null });
      }
    },

    async signIn(username, password) {
      const parsed = ownerUsernameSchema.safeParse(username);
      if (!parsed.success) return { ok: false, message: SIGN_IN_MESSAGES.wrongCredentials };
      try {
        const { userId } = await auth.signIn(usernameToEmail(parsed.data), password);
        const user = { userId, username: parsed.data };
        await marker.write(user);
        set({ status: 'con_sesion', user, notice: null });
        return { ok: true };
      } catch (error) {
        return { ok: false, message: signInErrorMessage(error) };
      }
    },

    async signOut() {
      await auth.signOut();
      await marker.clear();
      set({ status: 'sin_sesion', user: null, notice: null });
    },

    async expire(message) {
      await auth.signOut();
      await marker.clear();
      set({ status: 'sin_sesion', user: null, notice: message });
    },

    clearNotice() {
      set({ notice: null });
    },
  }));
}

export type SessionStore = ReturnType<typeof createSessionStore>;
