import type { StockChange } from '@haycerca/shared';

import type { OwnerApi } from './owner-api';
import type { ConfirmedOp, OwnerRepository } from './owner-repository';
import { createOwnerStore } from './owner-store';
import type { OwnerSnapshot, OwnerState, PendingOp } from './types';

const NOW = new Date('2026-12-15T12:00:00.000Z');
const P1 = '11111111-1111-4111-8111-111111111111';
const P2 = '22222222-2222-4222-8222-222222222222';
const P3 = '33333333-3333-4333-8333-333333333333';

function memoryRepo(initialSnapshot: OwnerSnapshot | null = null, userId: string | null = null) {
  let snapshot = initialSnapshot;
  let user = userId;
  let pending: PendingOp[] = [];
  const repo: OwnerRepository = {
    getUserId: async () => user,
    setUserId: async (value) => {
      user = value;
    },
    reset: async () => {
      snapshot = null;
      user = null;
      pending = [];
    },
    getSnapshot: async () => snapshot,
    replaceSnapshot: async (value) => {
      snapshot = value;
    },
    listPending: async () => [...pending],
    enqueue: async (ops) => {
      for (const op of ops) {
        pending = pending.filter((p) => p.productId !== op.productId);
        pending.push(op);
      }
    },
    confirmOps: async (items: ConfirmedOp[]) => {
      const ids = new Set(items.map((i) => i.opId));
      for (const item of items) {
        const op = pending.find((p) => p.opId === item.opId);
        if (op && item.applied && snapshot) {
          snapshot = {
            ...snapshot,
            products: snapshot.products.map((p) =>
              p.productId === op.productId
                ? { ...p, status: op.status, confirmedAt: op.changedAt }
                : p,
            ),
          };
        }
      }
      pending = pending.filter((p) => !ids.has(p.opId));
    },
  };
  return { repo, getUser: () => user, getPending: () => pending };
}

const snapshot: OwnerSnapshot = {
  businessId: 'b1',
  businessName: 'Bodega',
  verification: 'verificado',
  syncedAt: NOW.toISOString(),
  products: [
    {
      productId: P1,
      name: 'Arroz',
      presentation: null,
      sortOrder: 1,
      status: 'disponible',
      confirmedAt: '2026-12-15T09:00:00.000Z',
    },
    {
      productId: P2,
      name: 'Aceite',
      presentation: null,
      sortOrder: 2,
      status: 'agotado',
      confirmedAt: '2026-12-15T09:00:00.000Z',
    },
    {
      productId: P3,
      name: 'Cerveza',
      presentation: null,
      sortOrder: 3,
      status: 'sin_confirmar',
      confirmedAt: null,
    },
  ],
};

function okApi(calls: StockChange[][] = []): OwnerApi {
  return {
    applyChanges: async (changes) => {
      calls.push(changes);
      return changes.map((c) => ({ op_id: c.op_id, result: 'aplicado' as const }));
    },
    fetchState: async (): Promise<OwnerState> => ({
      kind: 'ok',
      snapshot: {
        businessId: snapshot.businessId,
        businessName: snapshot.businessName,
        verification: 'verificado',
        products: snapshot.products,
      },
    }),
  };
}

let counter = 0;
const newId = () => `00000000-0000-4000-8000-${String(++counter).padStart(12, '0')}`;

describe('createOwnerStore', () => {
  it('start con otro usuario vacía lo del anterior', async () => {
    const { repo, getUser } = memoryRepo(snapshot, 'u-viejo');
    await repo.enqueue([{ opId: newId(), productId: P1, status: 'agotado', changedAt: 'x' }]);
    const store = createOwnerStore({ repo, api: okApi(), newId, now: () => NOW });
    await store.getState().start('u-nuevo');
    expect(getUser()).toBe('u-nuevo');
    expect(store.getState()).toMatchObject({ loaded: true, snapshot: null, pending: [] });
  });

  it('start con el mismo usuario conserva los pendientes', async () => {
    const { repo } = memoryRepo(snapshot, 'u1');
    await repo.enqueue([{ opId: newId(), productId: P1, status: 'agotado', changedAt: 'x' }]);
    const store = createOwnerStore({ repo, api: okApi(), newId, now: () => NOW });
    await store.getState().start('u1');
    expect(store.getState().pending).toHaveLength(1);
    expect(store.getState().snapshot?.businessName).toBe('Bodega');
  });

  it('setProductStatus guarda el cambio, lo envía y queda sin pendientes', async () => {
    const calls: StockChange[][] = [];
    const { repo } = memoryRepo(snapshot, 'u1');
    const store = createOwnerStore({ repo, api: okApi(calls), newId, now: () => NOW });
    await store.getState().start('u1');
    await store.getState().setProductStatus(P2, 'disponible');
    expect(store.getState().pending).toHaveLength(1);
    await store.getState().syncNow();
    expect(calls).toHaveLength(1);
    expect(calls[0]?.[0]).toMatchObject({
      product_id: P2,
      status: 'disponible',
      changed_at: NOW.toISOString(),
    });
    expect(store.getState().pending).toEqual([]);
    expect(store.getState().lastOutcome?.status).toBe('ok');
  });

  it('sin conexión el cambio queda pendiente y se envía en el siguiente intento', async () => {
    const calls: StockChange[][] = [];
    let online = false;
    const base = okApi(calls);
    const api: OwnerApi = {
      applyChanges: async (changes) => {
        if (!online) throw new TypeError('Network request failed');
        return base.applyChanges(changes);
      },
      fetchState: base.fetchState,
    };
    const { repo } = memoryRepo(snapshot, 'u1');
    const store = createOwnerStore({ repo, api, newId, now: () => NOW });
    await store.getState().start('u1');
    await store.getState().setProductStatus(P1, 'agotado');
    await store.getState().syncNow();
    expect(store.getState().lastOutcome).toEqual({ status: 'sin_conexion' });
    expect(store.getState().pending).toHaveLength(1);

    online = true;
    await store.getState().syncNow();
    expect(store.getState().pending).toEqual([]);
    expect(calls).toHaveLength(1);
  });

  it('confirmAll renueva solo los productos con estado conocido y conserva su estado', async () => {
    const { repo } = memoryRepo(snapshot, 'u1');
    const api = okApi();
    const offline: OwnerApi = {
      applyChanges: async () => {
        throw new TypeError('Network request failed');
      },
      fetchState: api.fetchState,
    };
    const store = createOwnerStore({ repo, api: offline, newId, now: () => NOW });
    await store.getState().start('u1');
    const count = await store.getState().confirmAll();
    expect(count).toBe(2);
    await store.getState().syncNow();
    const byProduct = Object.fromEntries(
      store.getState().pending.map((op) => [op.productId, op.status]),
    );
    expect(byProduct).toEqual({ [P1]: 'disponible', [P2]: 'agotado' });
    expect(store.getState().pending.every((op) => op.changedAt === NOW.toISOString())).toBe(true);
  });

  it('confirmAll sin productos con estado devuelve 0 y no encola nada', async () => {
    const empty: OwnerSnapshot = {
      ...snapshot,
      products: snapshot.products.filter((p) => p.status === 'sin_confirmar'),
    };
    const { repo, getPending } = memoryRepo(empty, 'u1');
    const store = createOwnerStore({ repo, api: okApi(), newId, now: () => NOW });
    await store.getState().start('u1');
    expect(await store.getState().confirmAll()).toBe(0);
    expect(getPending()).toEqual([]);
  });

  it('dos syncNow seguidos comparten el mismo ciclo y piden uno más al terminar', async () => {
    const calls: StockChange[][] = [];
    const { repo } = memoryRepo(snapshot, 'u1');
    const store = createOwnerStore({ repo, api: okApi(calls), newId, now: () => NOW });
    await store.getState().start('u1');
    await repo.enqueue([
      { opId: newId(), productId: P1, status: 'agotado', changedAt: NOW.toISOString() },
    ]);
    const first = store.getState().syncNow();
    const second = store.getState().syncNow();
    expect(second).toBe(first);
    await first;
    expect(store.getState().syncing).toBe(false);
    expect(calls).toHaveLength(1);
  });

  it('clear vacía todo', async () => {
    const { repo, getUser } = memoryRepo(snapshot, 'u1');
    const store = createOwnerStore({ repo, api: okApi(), newId, now: () => NOW });
    await store.getState().start('u1');
    await store.getState().clear();
    expect(getUser()).toBeNull();
    expect(store.getState()).toMatchObject({ snapshot: null, pending: [] });
  });
});
