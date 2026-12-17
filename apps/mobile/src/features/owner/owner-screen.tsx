import type { StockStatus } from '@haycerca/shared';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import { useStore } from 'zustand';

import { useNow } from '../../hooks/use-now';
import { useOnline } from '../../hooks/use-online';
import { authAutoRefresh, ownerStore, sessionStore } from '../../runtime';
import { OwnerScreenView } from './owner-screen-view';
import { describeSyncStatus } from './sync-status';
import { useAutoSync } from './use-auto-sync';
import { buildProductViews, reconfirmableStatuses } from './view-model';

export const SESSION_EXPIRED_MESSAGE =
  'Tu sesión venció. Entra de nuevo para enviar tus cambios; siguen guardados en el teléfono.';

export function OwnerScreen({ onBack }: { onBack: () => void }) {
  const userId = useStore(sessionStore, (state) => state.user?.userId ?? null);
  const loaded = useStore(ownerStore, (state) => state.loaded);
  const snapshot = useStore(ownerStore, (state) => state.snapshot);
  const pending = useStore(ownerStore, (state) => state.pending);
  const syncing = useStore(ownerStore, (state) => state.syncing);
  const lastOutcome = useStore(ownerStore, (state) => state.lastOutcome);

  const [ready, setReady] = useState(false);
  const now = useNow();
  const online = useOnline();

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    void ownerStore
      .getState()
      .start(userId)
      .then(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
      setReady(false);
    };
  }, [userId]);

  const syncNow = useCallback(() => {
    void ownerStore.getState().syncNow();
  }, []);

  useAutoSync({
    enabled: ready,
    pendingCount: pending.length,
    syncNow,
    authRefresh: authAutoRefresh,
  });

  useEffect(() => {
    if (lastOutcome?.status === 'sesion_vencida') {
      void sessionStore.getState().expire(SESSION_EXPIRED_MESSAGE);
    }
  }, [lastOutcome]);

  const products = useMemo(
    () => (snapshot ? buildProductViews(snapshot.products, pending, now) : null),
    [snapshot, pending, now],
  );
  const reconfirmable = useMemo(() => reconfirmableStatuses(products ?? []).length, [products]);

  const status = describeSyncStatus({
    online,
    syncing,
    pendingCount: pending.length,
    outcome: lastOutcome,
    syncedAt: snapshot?.syncedAt ?? null,
    now,
  });

  const confirmAll = () => {
    Alert.alert(
      'Todo sigue igual',
      reconfirmable === 1
        ? 'Vas a confirmar que el producto sigue igual que ahora. ¿Es correcto?'
        : `Vas a confirmar que los ${reconfirmable} productos con estado siguen igual que ahora. ¿Es correcto?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Sí, siguen igual', onPress: () => void ownerStore.getState().confirmAll() },
      ],
    );
  };

  const signOut = () => {
    const doSignOut = async () => {
      await ownerStore.getState().clear();
      await sessionStore.getState().signOut();
    };
    if (pending.length === 0) {
      void doSignOut();
      return;
    }
    Alert.alert(
      'Cerrar sesión',
      pending.length === 1
        ? 'Tienes 1 cambio sin enviar. Si cierras sesión se perderá.'
        : `Tienes ${pending.length} cambios sin enviar. Si cierras sesión se perderán.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Cerrar sesión igualmente', style: 'destructive', onPress: () => void doSignOut() },
      ],
    );
  };

  return (
    <OwnerScreenView
      businessName={snapshot?.businessName ?? null}
      products={products}
      now={now}
      status={status}
      loading={!loaded}
      canConfirmAll={reconfirmable > 0}
      onBack={onBack}
      onSetStatus={(productId: string, next: StockStatus) =>
        void ownerStore.getState().setProductStatus(productId, next)
      }
      onConfirmAll={confirmAll}
      onSyncNow={syncNow}
      onSignOut={signOut}
    />
  );
}
