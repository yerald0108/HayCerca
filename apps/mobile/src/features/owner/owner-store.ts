import type { StockStatus } from '@haycerca/shared';
import { createStore } from 'zustand/vanilla';

import type { OwnerApi } from './owner-api';
import type { OwnerRepository } from './owner-repository';
import { type SyncOutcome, runSync } from './sync-engine';
import type { OwnerSnapshot, PendingOp } from './types';
import { buildProductViews, reconfirmableStatuses } from './view-model';

export type OwnerState = {
  /** Ya se leyó la base local; antes de eso no se muestra nada. */
  loaded: boolean;
  snapshot: OwnerSnapshot | null;
  pending: PendingOp[];
  syncing: boolean;
  /** Resultado del último intento de sincronización; null si aún no hubo ninguno. */
  lastOutcome: SyncOutcome | null;
};

export type OwnerActions = {
  /** Prepara la base local para este usuario; si es otro distinto del anterior, la vacía. */
  start(userId: string): Promise<void>;
  /** Cambia el estado de un producto y lo deja en la cola para enviarlo. */
  setProductStatus(productId: string, status: StockStatus): Promise<void>;
  /** "Todo sigue igual": renueva la confirmación de todo lo que ya tiene estado. Devuelve cuántos. */
  confirmAll(): Promise<number>;
  /** Envía los pendientes y descarga el estado real. Si ya hay una en curso, pide otra al terminar. */
  syncNow(): Promise<SyncOutcome>;
  /** Vacía la base local (al cerrar sesión). */
  clear(): Promise<void>;
};

export type OwnerStoreDeps = {
  repo: OwnerRepository;
  api: OwnerApi;
  now?: () => Date;
  newId: () => string;
};

const initialState: OwnerState = {
  loaded: false,
  snapshot: null,
  pending: [],
  syncing: false,
  lastOutcome: null,
};

export function createOwnerStore({ repo, api, now = () => new Date(), newId }: OwnerStoreDeps) {
  let running: Promise<SyncOutcome> | null = null;
  let rerunRequested = false;

  const store = createStore<OwnerState & OwnerActions>((set, get) => {
    async function refreshLocal() {
      const [snapshot, pending] = await Promise.all([repo.getSnapshot(), repo.listPending()]);
      set({ loaded: true, snapshot, pending });
    }

    async function syncLoop(): Promise<SyncOutcome> {
      set({ syncing: true });
      let outcome: SyncOutcome = { status: 'error' };
      try {
        do {
          rerunRequested = false;
          try {
            outcome = await runSync({ repo, api, now });
          } catch {
            outcome = { status: 'error' };
          }
          await refreshLocal();
          set({ lastOutcome: outcome });
        } while (rerunRequested && outcome.status === 'ok');
      } finally {
        set({ syncing: false });
        running = null;
      }
      return outcome;
    }

    return {
      ...initialState,

      async start(userId) {
        const previous = await repo.getUserId();
        if (previous !== userId) {
          await repo.reset();
          await repo.setUserId(userId);
        }
        await refreshLocal();
      },

      async setProductStatus(productId, status) {
        await repo.enqueue([{ opId: newId(), productId, status, changedAt: now().toISOString() }]);
        await refreshLocal();
        void get().syncNow();
      },

      async confirmAll() {
        const { snapshot, pending } = get();
        if (!snapshot) return 0;
        const targets = reconfirmableStatuses(buildProductViews(snapshot.products, pending, now()));
        if (targets.length === 0) return 0;
        const changedAt = now().toISOString();
        await repo.enqueue(
          targets.map((target) => ({
            opId: newId(),
            productId: target.productId,
            status: target.status,
            changedAt,
          })),
        );
        await refreshLocal();
        void get().syncNow();
        return targets.length;
      },

      syncNow() {
        if (running) {
          rerunRequested = true;
          return running;
        }
        running = syncLoop();
        return running;
      },

      async clear() {
        await repo.reset();
        set({ ...initialState, loaded: true });
      },
    };
  });

  return store;
}

export type OwnerStore = ReturnType<typeof createOwnerStore>;
