import NetInfo from '@react-native-community/netinfo';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { isOnlineState } from '../../hooks/use-online';

export const RETRY_INTERVAL_MS = 60_000;

type Options = {
  enabled: boolean;
  pendingCount: number;
  syncNow: () => void;
  authRefresh?: { start: () => void; stop: () => void };
};

/**
 * Dispara la sincronización sola: al volver la conexión, al abrir la app o volver a ella,
 * y cada minuto mientras haya cambios sin enviar.
 */
export function useAutoSync({ enabled, pendingCount, syncNow, authRefresh }: Options) {
  useEffect(() => {
    if (!enabled) return;
    authRefresh?.start();
    // NetInfo avisa al suscribirse, así que esto también cubre la sincronización al abrir.
    const unsubscribeNet = NetInfo.addEventListener((state) => {
      if (isOnlineState(state)) syncNow();
    });
    const appSubscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') {
        authRefresh?.start();
        syncNow();
      } else {
        authRefresh?.stop();
      }
    });
    return () => {
      unsubscribeNet();
      appSubscription.remove();
      authRefresh?.stop();
    };
  }, [enabled, syncNow, authRefresh]);

  useEffect(() => {
    if (!enabled || pendingCount === 0) return;
    const id = setInterval(syncNow, RETRY_INTERVAL_MS);
    return () => clearInterval(id);
  }, [enabled, pendingCount, syncNow]);
}
