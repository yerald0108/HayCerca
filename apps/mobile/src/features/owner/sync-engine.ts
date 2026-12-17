import { MAX_CHANGES_PER_BATCH, type StockChange } from '@haycerca/shared';

import { classifyError } from '../../lib/classify-error';
import type { OwnerApi } from './owner-api';
import type { OwnerRepository } from './owner-repository';
import type { PendingOp } from './types';

export type SyncOutcome =
  | { status: 'ok'; sent: number }
  | { status: 'sin_conexion' }
  | { status: 'cuenta_inactiva' }
  | { status: 'negocio_no_verificado' }
  | { status: 'sin_cuenta' }
  | { status: 'sesion_vencida' }
  | { status: 'error' };

export type SyncDeps = {
  repo: OwnerRepository;
  api: OwnerApi;
  now: () => Date;
};

function toStockChange(op: PendingOp): StockChange {
  return { op_id: op.opId, product_id: op.productId, status: op.status, changed_at: op.changedAt };
}

function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) chunks.push(items.slice(i, i + size));
  return chunks;
}

/** Traduce un error de red o de Supabase al resultado que la app sabe mostrar. */
function outcomeFromError(error: unknown): SyncOutcome {
  const kind = classifyError(error);
  if (kind === 'sin_conexion') return { status: 'sin_conexion' };
  if (kind === 'sesion') return { status: 'sesion_vencida' };
  if (kind === 'cuenta_inactiva') return { status: 'cuenta_inactiva' };
  return { status: 'error' };
}

/**
 * Un ciclo de sincronización:
 * 1. Envía los cambios pendientes (de 200 en 200) y los saca de la cola lo que el servidor procesó.
 * 2. Descarga el estado real del negocio y lo guarda en el teléfono.
 * Nunca borra un cambio pendiente que el servidor no haya confirmado.
 */
export async function runSync({ repo, api, now }: SyncDeps): Promise<SyncOutcome> {
  let sent = 0;
  const pending = await repo.listPending();

  for (const batch of chunk(pending, MAX_CHANGES_PER_BATCH)) {
    let response;
    try {
      response = await api.applyChanges(batch.map(toStockChange));
    } catch (error) {
      const outcome = outcomeFromError(error);
      if (outcome.status !== 'cuenta_inactiva') return outcome;
      // El servidor usa el mismo mensaje para cuenta desactivada y negocio sin verificar.
      try {
        const state = await api.fetchState();
        if (state.kind === 'negocio_no_verificado') return { status: 'negocio_no_verificado' };
        if (state.kind === 'sin_cuenta') return { status: 'sin_cuenta' };
      } catch {
        // Si tampoco se puede consultar, se queda el mensaje general.
      }
      return outcome;
    }

    const sentIds = new Set(batch.map((op) => op.opId));
    const confirmed = response
      .filter((item) => sentIds.has(item.op_id))
      .map((item) => ({
        opId: item.op_id,
        applied: item.result === 'aplicado' || item.result === 'duplicado',
      }));
    await repo.confirmOps(confirmed);
    sent += confirmed.length;
  }

  try {
    const state = await api.fetchState();
    switch (state.kind) {
      case 'ok':
        await repo.replaceSnapshot({ ...state.snapshot, syncedAt: now().toISOString() });
        return { status: 'ok', sent };
      case 'sin_cuenta':
        return { status: 'sin_cuenta' };
      case 'cuenta_inactiva':
        return { status: 'cuenta_inactiva' };
      case 'negocio_no_verificado':
        return { status: 'negocio_no_verificado' };
    }
  } catch (error) {
    return outcomeFromError(error);
  }
}
