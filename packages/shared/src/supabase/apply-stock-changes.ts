import {
  type StockChange,
  type SyncResponse,
  stockChangeBatchSchema,
  syncResponseSchema,
} from '../sync/stock-sync';
import type { HayCercaClient } from './client';

/**
 * Envía las operaciones del dueño al servidor. Valida lo que sale y lo que vuelve.
 * Si el servidor rechaza la cuenta (desactivada o negocio sin verificar), lanza el error
 * con el mensaje `cuenta_inactiva`.
 */
export async function applyStockChanges(
  client: HayCercaClient,
  changes: StockChange[],
): Promise<SyncResponse> {
  const payload = stockChangeBatchSchema.parse(changes);
  const { data, error } = await client.rpc('apply_stock_changes', { p_changes: payload });
  if (error) throw error;
  return syncResponseSchema.parse(data);
}
