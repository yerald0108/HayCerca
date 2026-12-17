import { formatAge } from '@haycerca/shared';

import type { SyncOutcome } from './sync-engine';

export type SyncTone = 'ok' | 'info' | 'warn' | 'error';

export type SyncStatusInput = {
  online: boolean;
  syncing: boolean;
  pendingCount: number;
  outcome: SyncOutcome | null;
  /** Hora de la última descarga del servidor, si la hubo. */
  syncedAt: string | null;
  now: Date;
};

export type SyncStatusView = {
  tone: SyncTone;
  text: string;
  /** Se muestra "Sincronizar ahora". */
  canSyncNow: boolean;
};

export const SYNC_TEXTS = {
  inactive: 'Tu cuenta no está activa. Contacta al administrador.',
  unverified: 'Tu negocio aún no está verificado. Contacta al administrador.',
  noAccount: 'Esta cuenta no tiene un negocio asignado. Contacta al administrador.',
  offline:
    'Sin conexión. Tus cambios se guardan en el teléfono y se envían cuando vuelva internet.',
  error: 'No se pudo sincronizar. Inténtalo de nuevo.',
  syncing: 'Sincronizando...',
} as const;

function pendingText(count: number): string {
  return count === 1 ? '1 cambio sin enviar' : `${count} cambios sin enviar`;
}

/** Decide qué avisar al dueño sobre el estado de sus datos, de lo más grave a lo más leve. */
export function describeSyncStatus(input: SyncStatusInput): SyncStatusView {
  const { online, syncing, pendingCount, outcome, syncedAt, now } = input;
  const keptNote = pendingCount > 0 ? ` ${pendingText(pendingCount)} en el teléfono.` : '';

  switch (outcome?.status) {
    case 'cuenta_inactiva':
      return { tone: 'error', text: SYNC_TEXTS.inactive + keptNote, canSyncNow: false };
    case 'negocio_no_verificado':
      return { tone: 'error', text: SYNC_TEXTS.unverified + keptNote, canSyncNow: false };
    case 'sin_cuenta':
      return { tone: 'error', text: SYNC_TEXTS.noAccount, canSyncNow: false };
    default:
      break;
  }

  if (syncing) return { tone: 'info', text: SYNC_TEXTS.syncing, canSyncNow: false };

  if (!online || outcome?.status === 'sin_conexion') {
    return {
      tone: 'warn',
      text:
        pendingCount > 0
          ? `${SYNC_TEXTS.offline} ${pendingText(pendingCount)}.`
          : SYNC_TEXTS.offline,
      canSyncNow: online && pendingCount > 0,
    };
  }

  if (outcome?.status === 'error') {
    return { tone: 'error', text: SYNC_TEXTS.error, canSyncNow: true };
  }

  if (pendingCount > 0) {
    return { tone: 'info', text: pendingText(pendingCount), canSyncNow: true };
  }

  return {
    tone: 'ok',
    text: syncedAt ? `Todo enviado. Sincronizado ${formatAge(syncedAt, now)}.` : 'Todo enviado.',
    canSyncNow: false,
  };
}
