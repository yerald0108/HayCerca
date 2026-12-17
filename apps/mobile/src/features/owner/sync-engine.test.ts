import { MAX_CHANGES_PER_BATCH, type StockChange, type SyncResponse } from '@haycerca/shared';

import type { OwnerApi } from './owner-api';
import type { ConfirmedOp, OwnerRepository } from './owner-repository';
import { runSync } from './sync-engine';
import type { OwnerSnapshot, OwnerState, PendingOp } from './types';

const NOW = new Date('2026-12-15T12:00:00.000Z');
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

function fakeRepo(initial: PendingOp[] = []) {
  let pending = [...initial];
  let snapshot: OwnerSnapshot | null = null;
  const confirmed: ConfirmedOp[] = [];
  const repo: OwnerRepository = {
    getUserId: async () => null,
    setUserId: async () => undefined,
    reset: async () => undefined,
    getSnapshot: async () => snapshot,
    replaceSnapshot: async (value) => {
      snapshot = value;
    },
    listPending: async () => [...pending],
    enqueue: async () => undefined,
    confirmOps: async (items) => {
      confirmed.push(...items);
      const ids = new Set(items.map((i) => i.opId));
      pending = pending.filter((op) => !ids.has(op.opId));
    },
  };
  return { repo, confirmed, getSnapshot: () => snapshot, getPending: () => pending };
}

const okState: OwnerState = {
  kind: 'ok',
  snapshot: {
    businessId: 'b1',
    businessName: 'Bodega',
    verification: 'verificado',
    products: [],
  },
};

function makeOp(n: number): PendingOp {
  return {
    opId: uuid(n),
    productId: uuid(1000 + n),
    status: 'disponible',
    changedAt: '2026-12-15T11:00:00.000Z',
  };
}

function api(overrides: Partial<OwnerApi> = {}): OwnerApi {
  return {
    applyChanges: async (changes: StockChange[]): Promise<SyncResponse> =>
      changes.map((c) => ({ op_id: c.op_id, result: 'aplicado' as const })),
    fetchState: async () => okState,
    ...overrides,
  };
}

describe('runSync', () => {
  it('sin pendientes solo descarga el estado', async () => {
    const { repo, getSnapshot } = fakeRepo();
    const applyChanges = jest.fn();
    const result = await runSync({ repo, api: api({ applyChanges }), now: () => NOW });
    expect(result).toEqual({ status: 'ok', sent: 0 });
    expect(applyChanges).not.toHaveBeenCalled();
    expect(getSnapshot()).toMatchObject({ businessName: 'Bodega', syncedAt: NOW.toISOString() });
  });

  it('envía los pendientes y los saca de la cola', async () => {
    const { repo, confirmed, getPending } = fakeRepo([makeOp(1), makeOp(2)]);
    const result = await runSync({ repo, api: api(), now: () => NOW });
    expect(result).toEqual({ status: 'ok', sent: 2 });
    expect(confirmed).toEqual([
      { opId: uuid(1), applied: true },
      { opId: uuid(2), applied: true },
    ]);
    expect(getPending()).toEqual([]);
  });

  it('distingue lo aplicado de lo descartado y de lo duplicado', async () => {
    const { repo, confirmed } = fakeRepo([makeOp(1), makeOp(2), makeOp(3), makeOp(4)]);
    await runSync({
      repo,
      api: api({
        applyChanges: async () => [
          { op_id: uuid(1), result: 'aplicado' },
          { op_id: uuid(2), result: 'conflicto_descartado' },
          { op_id: uuid(3), result: 'duplicado' },
          { op_id: uuid(4), result: 'producto_no_asignado' },
        ],
      }),
      now: () => NOW,
    });
    expect(confirmed.map((c) => c.applied)).toEqual([true, false, true, false]);
  });

  it('manda los pendientes en lotes del tamaño máximo', async () => {
    const ops = Array.from({ length: MAX_CHANGES_PER_BATCH + 5 }, (_, i) => makeOp(i + 1));
    const { repo, getPending } = fakeRepo(ops);
    const sizes: number[] = [];
    const result = await runSync({
      repo,
      api: api({
        applyChanges: async (changes) => {
          sizes.push(changes.length);
          return changes.map((c) => ({ op_id: c.op_id, result: 'aplicado' as const }));
        },
      }),
      now: () => NOW,
    });
    expect(sizes).toEqual([MAX_CHANGES_PER_BATCH, 5]);
    expect(result).toEqual({ status: 'ok', sent: MAX_CHANGES_PER_BATCH + 5 });
    expect(getPending()).toEqual([]);
  });

  it('sin conexión conserva los pendientes y no descarga nada', async () => {
    const { repo, getPending, getSnapshot } = fakeRepo([makeOp(1)]);
    const fetchState = jest.fn();
    const result = await runSync({
      repo,
      api: api({
        applyChanges: async () => {
          throw new TypeError('Network request failed');
        },
        fetchState,
      }),
      now: () => NOW,
    });
    expect(result).toEqual({ status: 'sin_conexion' });
    expect(getPending()).toHaveLength(1);
    expect(fetchState).not.toHaveBeenCalled();
    expect(getSnapshot()).toBeNull();
  });

  it('cuenta inactiva conserva los pendientes', async () => {
    const { repo, getPending } = fakeRepo([makeOp(1)]);
    const result = await runSync({
      repo,
      api: api({
        applyChanges: async () => {
          throw { message: 'cuenta_inactiva', code: '42501' };
        },
        fetchState: async () => ({ kind: 'cuenta_inactiva' }),
      }),
      now: () => NOW,
    });
    expect(result).toEqual({ status: 'cuenta_inactiva' });
    expect(getPending()).toHaveLength(1);
  });

  it('distingue un negocio sin verificar cuando el servidor rechaza con cuenta_inactiva', async () => {
    const { repo, getPending } = fakeRepo([makeOp(1)]);
    const result = await runSync({
      repo,
      api: api({
        applyChanges: async () => {
          throw { message: 'cuenta_inactiva', code: '42501' };
        },
        fetchState: async () => ({ kind: 'negocio_no_verificado', businessName: 'Bodega' }),
      }),
      now: () => NOW,
    });
    expect(result).toEqual({ status: 'negocio_no_verificado' });
    expect(getPending()).toHaveLength(1);
  });

  it('sesión vencida conserva los pendientes', async () => {
    const { repo, getPending } = fakeRepo([makeOp(1)]);
    const result = await runSync({
      repo,
      api: api({
        applyChanges: async () => {
          throw { code: 'PGRST301', message: 'JWT expired' };
        },
      }),
      now: () => NOW,
    });
    expect(result).toEqual({ status: 'sesion_vencida' });
    expect(getPending()).toHaveLength(1);
  });

  it('si se envió pero falla la descarga, lo enviado ya no está pendiente', async () => {
    const { repo, getPending } = fakeRepo([makeOp(1)]);
    const result = await runSync({
      repo,
      api: api({
        fetchState: async () => {
          throw new TypeError('Network request failed');
        },
      }),
      now: () => NOW,
    });
    expect(result).toEqual({ status: 'sin_conexion' });
    expect(getPending()).toEqual([]);
  });

  it('un error desconocido se informa como error', async () => {
    const { repo } = fakeRepo();
    const result = await runSync({
      repo,
      api: api({
        fetchState: async () => {
          throw new Error('algo raro');
        },
      }),
      now: () => NOW,
    });
    expect(result).toEqual({ status: 'error' });
  });

  it.each([
    ['sin_cuenta', { kind: 'sin_cuenta' }],
    ['cuenta_inactiva', { kind: 'cuenta_inactiva' }],
    ['negocio_no_verificado', { kind: 'negocio_no_verificado', businessName: 'B' }],
  ] as const)('estado %s del servidor', async (status, state) => {
    const { repo, getSnapshot } = fakeRepo();
    const result = await runSync({
      repo,
      api: api({ fetchState: async () => state }),
      now: () => NOW,
    });
    expect(result).toEqual({ status });
    expect(getSnapshot()).toBeNull();
  });
});
