import { migrate } from './db/migrations';
import { createTestSqlDb } from './db/test-sql-db';
import { type OwnerRepository, createSqliteOwnerRepository } from './owner-repository';
import type { OwnerSnapshot, PendingOp } from './types';

const probe = createTestSqlDb();
const describeWithSqlite = probe ? describe : describe.skip;

const snapshot: OwnerSnapshot = {
  businessId: 'b1',
  businessName: 'Bodega Central',
  verification: 'verificado',
  syncedAt: '2026-12-15T10:00:00.000Z',
  products: [
    {
      productId: 'p1',
      name: 'Arroz',
      presentation: '1 lb',
      sortOrder: 1,
      status: 'agotado',
      confirmedAt: '2026-12-15T08:00:00.000Z',
    },
    {
      productId: 'p2',
      name: 'Aceite',
      presentation: null,
      sortOrder: 2,
      status: 'sin_confirmar',
      confirmedAt: null,
    },
  ],
};

const op = (opId: string, productId: string, status: PendingOp['status'], changedAt: string) => ({
  opId,
  productId,
  status,
  changedAt,
});

async function freshRepo(): Promise<OwnerRepository> {
  const db = createTestSqlDb();
  if (!db) throw new Error('SQLite no disponible');
  await migrate(db);
  return createSqliteOwnerRepository(db);
}

describeWithSqlite('repositorio SQLite del dueño', () => {
  it('migrate es repetible', async () => {
    const db = createTestSqlDb();
    if (!db) return;
    await migrate(db);
    await migrate(db);
    const row = await db.first<{ user_version: number }>('PRAGMA user_version');
    expect(row?.user_version).toBe(1);
  });

  it('sin datos no hay foto ni pendientes', async () => {
    const repo = await freshRepo();
    expect(await repo.getSnapshot()).toBeNull();
    expect(await repo.listPending()).toEqual([]);
    expect(await repo.getUserId()).toBeNull();
  });

  it('guarda y devuelve la foto del negocio', async () => {
    const repo = await freshRepo();
    await repo.replaceSnapshot(snapshot);
    const saved = await repo.getSnapshot();
    expect(saved).toMatchObject({ businessName: 'Bodega Central', verification: 'verificado' });
    expect(saved?.products).toHaveLength(2);
    await repo.replaceSnapshot({ ...snapshot, products: [snapshot.products[0]!] });
    expect((await repo.getSnapshot())?.products).toHaveLength(1);
  });

  it('de cada producto solo queda el cambio pendiente más reciente', async () => {
    const repo = await freshRepo();
    await repo.enqueue([op('o1', 'p1', 'disponible', '2026-12-15T10:01:00.000Z')]);
    await repo.enqueue([
      op('o2', 'p1', 'agotado', '2026-12-15T10:02:00.000Z'),
      op('o3', 'p2', 'disponible', '2026-12-15T10:02:00.000Z'),
    ]);
    const pending = await repo.listPending();
    expect(pending.map((p) => p.opId)).toEqual(['o2', 'o3']);
  });

  it('confirmar un cambio aplicado lo refleja en local y lo saca de la cola', async () => {
    const repo = await freshRepo();
    await repo.replaceSnapshot(snapshot);
    await repo.enqueue([op('o1', 'p1', 'disponible', '2026-12-15T10:30:00.000Z')]);
    await repo.confirmOps([{ opId: 'o1', applied: true }]);
    expect(await repo.listPending()).toEqual([]);
    const product = (await repo.getSnapshot())?.products.find((p) => p.productId === 'p1');
    expect(product).toMatchObject({
      status: 'disponible',
      confirmedAt: '2026-12-15T10:30:00.000Z',
    });
  });

  it('un cambio descartado sale de la cola sin tocar el producto', async () => {
    const repo = await freshRepo();
    await repo.replaceSnapshot(snapshot);
    await repo.enqueue([op('o1', 'p1', 'disponible', '2026-12-15T10:30:00.000Z')]);
    await repo.confirmOps([{ opId: 'o1', applied: false }]);
    expect(await repo.listPending()).toEqual([]);
    const product = (await repo.getSnapshot())?.products.find((p) => p.productId === 'p1');
    expect(product).toMatchObject({ status: 'agotado', confirmedAt: '2026-12-15T08:00:00.000Z' });
  });

  it('confirmar no pisa un dato local más nuevo', async () => {
    const repo = await freshRepo();
    await repo.replaceSnapshot({
      ...snapshot,
      products: [{ ...snapshot.products[0]!, confirmedAt: '2026-12-15T11:00:00.000Z' }],
    });
    await repo.enqueue([op('o1', 'p1', 'disponible', '2026-12-15T10:30:00.000Z')]);
    await repo.confirmOps([{ opId: 'o1', applied: true }]);
    const product = (await repo.getSnapshot())?.products[0];
    expect(product).toMatchObject({ status: 'agotado', confirmedAt: '2026-12-15T11:00:00.000Z' });
  });

  it('confirmar una operación desconocida no hace nada', async () => {
    const repo = await freshRepo();
    await expect(repo.confirmOps([{ opId: 'nada', applied: true }])).resolves.toBeUndefined();
  });

  it('reset borra todo', async () => {
    const repo = await freshRepo();
    await repo.setUserId('u1');
    await repo.replaceSnapshot(snapshot);
    await repo.enqueue([op('o1', 'p1', 'disponible', '2026-12-15T10:30:00.000Z')]);
    await repo.reset();
    expect(await repo.getUserId()).toBeNull();
    expect(await repo.getSnapshot()).toBeNull();
    expect(await repo.listPending()).toEqual([]);
  });
});
