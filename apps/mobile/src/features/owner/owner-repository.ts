import { stockStatusSchema } from '@haycerca/shared';

import { createMutex } from '../../lib/mutex';
import type { SqlDb } from './db/sql-db';
import type { OwnerSnapshot, PendingOp, SnapshotProduct, Verification } from './types';

export type ConfirmedOp = {
  opId: string;
  /** true si el servidor aplicó el cambio (o ya lo tenía); false si lo descartó. */
  applied: boolean;
};

/** Todo lo que la app del dueño guarda en el teléfono. */
export type OwnerRepository = {
  getUserId(): Promise<string | null>;
  setUserId(userId: string): Promise<void>;
  /** Borra todo: negocio, productos y cambios pendientes. */
  reset(): Promise<void>;
  getSnapshot(): Promise<OwnerSnapshot | null>;
  replaceSnapshot(snapshot: OwnerSnapshot): Promise<void>;
  listPending(): Promise<PendingOp[]>;
  /** Agrega cambios; de cada producto solo queda el más reciente. */
  enqueue(ops: PendingOp[]): Promise<void>;
  /** Quita de la cola lo que el servidor ya procesó y refleja en local lo que aplicó. */
  confirmOps(items: ConfirmedOp[]): Promise<void>;
};

type MetaRow = { key: string; value: string };
type ProductRow = {
  product_id: string;
  name: string;
  presentation: string | null;
  sort_order: number;
  status: string;
  confirmed_at: string | null;
};
type OutboxRow = { op_id: string; product_id: string; status: string; changed_at: string };

const VERIFICATIONS: Verification[] = ['pendiente', 'verificado', 'suspendido'];

export function createSqliteOwnerRepository(db: SqlDb): OwnerRepository {
  // Las escrituras se hacen de una en una para que no se mezclen entre sí.
  const exclusive = createMutex();

  async function getMeta(key: string): Promise<string | null> {
    const row = await db.first<MetaRow>('SELECT key, value FROM meta WHERE key = ?', [key]);
    return row?.value ?? null;
  }

  async function setMeta(key: string, value: string): Promise<void> {
    await db.run(
      'INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
      [key, value],
    );
  }

  return {
    getUserId: () => getMeta('user_id'),

    setUserId: (userId) => exclusive(() => setMeta('user_id', userId)),

    reset: () =>
      exclusive(() =>
        db.transaction(async () => {
          await db.run('DELETE FROM outbox');
          await db.run('DELETE FROM products');
          await db.run('DELETE FROM meta');
        }),
      ),

    async getSnapshot() {
      const [businessId, businessName, verification, syncedAt] = await Promise.all([
        getMeta('business_id'),
        getMeta('business_name'),
        getMeta('verification'),
        getMeta('synced_at'),
      ]);
      if (!businessId || !businessName || !verification || !syncedAt) return null;
      const rows = await db.all<ProductRow>(
        'SELECT product_id, name, presentation, sort_order, status, confirmed_at FROM products',
      );
      const products: SnapshotProduct[] = [];
      for (const row of rows) {
        const status = stockStatusSchema.safeParse(row.status);
        if (!status.success) continue;
        products.push({
          productId: row.product_id,
          name: row.name,
          presentation: row.presentation,
          sortOrder: row.sort_order,
          status: status.data,
          confirmedAt: row.confirmed_at,
        });
      }
      return {
        businessId,
        businessName,
        verification: VERIFICATIONS.find((v) => v === verification) ?? 'pendiente',
        products,
        syncedAt,
      };
    },

    replaceSnapshot: (snapshot) =>
      exclusive(() =>
        db.transaction(async () => {
          await db.run('DELETE FROM products');
          for (const product of snapshot.products) {
            await db.run(
              `INSERT INTO products (product_id, name, presentation, sort_order, status, confirmed_at)
               VALUES (?, ?, ?, ?, ?, ?)`,
              [
                product.productId,
                product.name,
                product.presentation,
                product.sortOrder,
                product.status,
                product.confirmedAt,
              ],
            );
          }
          await setMeta('business_id', snapshot.businessId);
          await setMeta('business_name', snapshot.businessName);
          await setMeta('verification', snapshot.verification);
          await setMeta('synced_at', snapshot.syncedAt);
        }),
      ),

    async listPending() {
      const rows = await db.all<OutboxRow>(
        'SELECT op_id, product_id, status, changed_at FROM outbox ORDER BY seq ASC',
      );
      const ops: PendingOp[] = [];
      for (const row of rows) {
        const status = stockStatusSchema.safeParse(row.status);
        if (!status.success) continue;
        ops.push({
          opId: row.op_id,
          productId: row.product_id,
          status: status.data,
          changedAt: row.changed_at,
        });
      }
      return ops;
    },

    enqueue: (ops) =>
      exclusive(() =>
        db.transaction(async () => {
          for (const op of ops) {
            await db.run('DELETE FROM outbox WHERE product_id = ?', [op.productId]);
            await db.run(
              'INSERT INTO outbox (op_id, product_id, status, changed_at) VALUES (?, ?, ?, ?)',
              [op.opId, op.productId, op.status, op.changedAt],
            );
          }
        }),
      ),

    confirmOps: (items) =>
      exclusive(() =>
        db.transaction(async () => {
          for (const item of items) {
            const op = await db.first<OutboxRow>(
              'SELECT op_id, product_id, status, changed_at FROM outbox WHERE op_id = ?',
              [item.opId],
            );
            if (!op) continue;
            if (item.applied) {
              await db.run(
                `UPDATE products SET status = ?, confirmed_at = ?
                 WHERE product_id = ? AND (confirmed_at IS NULL OR confirmed_at < ?)`,
                [op.status, op.changed_at, op.product_id, op.changed_at],
              );
            }
            await db.run('DELETE FROM outbox WHERE op_id = ?', [item.opId]);
          }
        }),
      ),
  };
}
