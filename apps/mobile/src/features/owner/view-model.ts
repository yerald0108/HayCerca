import { type StockStatus, effectiveStockStatus } from '@haycerca/shared';

import type { PendingOp, ProductView, SnapshotProduct } from './types';

/**
 * Combina lo que dice el servidor con los cambios que aún no se enviaron.
 * Mientras un cambio está pendiente se muestra el del dueño; si no, se aplica la regla de 48 h.
 */
export function buildProductViews(
  products: SnapshotProduct[],
  pending: PendingOp[],
  now: Date,
): ProductView[] {
  const latestByProduct = new Map<string, PendingOp>();
  for (const op of pending) {
    const current = latestByProduct.get(op.productId);
    if (!current || op.changedAt > current.changedAt) latestByProduct.set(op.productId, op);
  }

  return products
    .map((product) => {
      const op = latestByProduct.get(product.productId);
      const view: ProductView = op
        ? {
            productId: product.productId,
            name: product.name,
            presentation: product.presentation,
            status: effectiveStockStatus(op.status, op.changedAt, now),
            confirmedAt: op.changedAt,
            pending: true,
          }
        : {
            productId: product.productId,
            name: product.name,
            presentation: product.presentation,
            status: effectiveStockStatus(product.status, product.confirmedAt, now),
            confirmedAt: product.confirmedAt,
            pending: false,
          };
      return { view, sortOrder: product.sortOrder };
    })
    .sort((a, b) => a.sortOrder - b.sortOrder || a.view.name.localeCompare(b.view.name, 'es'))
    .map((entry) => entry.view);
}

/** Productos cuyo estado conocido se puede reconfirmar con "Todo sigue igual". */
export function reconfirmableStatuses(
  views: ProductView[],
): { productId: string; status: StockStatus }[] {
  return views
    .filter((view) => view.status !== 'sin_confirmar')
    .map((view) => ({ productId: view.productId, status: view.status }));
}
