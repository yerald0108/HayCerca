import { z } from 'zod';

import { type StockStatus, stockStatusSchema } from '../stock/stock-status';

/** Pasado este tiempo sin confirmar, un producto vuelve a "sin confirmar". */
export const STOCK_TTL_HOURS = 48;

/** Tope de operaciones por envío; el servidor rechaza lotes mayores. */
export const MAX_CHANGES_PER_BATCH = 200;

/** Una operación de stock hecha por el dueño, tal como se envía al servidor. */
export const stockChangeSchema = z.object({
  /** Identificador generado en el teléfono; reenviar la misma operación no la duplica. */
  op_id: z.uuid(),
  product_id: z.uuid(),
  status: stockStatusSchema,
  /** Hora del dispositivo en que el dueño hizo el cambio. */
  changed_at: z.iso.datetime({ offset: true }),
});
export type StockChange = z.infer<typeof stockChangeSchema>;

export const stockChangeBatchSchema = z.array(stockChangeSchema).max(MAX_CHANGES_PER_BATCH);

export const syncResultSchema = z.enum([
  'aplicado',
  'conflicto_descartado',
  'duplicado',
  'producto_no_asignado',
]);
export type SyncResult = z.infer<typeof syncResultSchema>;

export const syncResponseSchema = z.array(
  z.object({
    op_id: z.uuid(),
    result: syncResultSchema,
  }),
);
export type SyncResponse = z.infer<typeof syncResponseSchema>;

/**
 * Estado que debe mostrarse. Es la misma regla que aplica el servidor en la vista
 * `business_stock`, para que la app dé el mismo resultado sin conexión.
 */
export function effectiveStockStatus(
  status: StockStatus,
  confirmedAt: string | Date | null,
  now: Date = new Date(),
): StockStatus {
  if (status === 'sin_confirmar' || confirmedAt === null) return 'sin_confirmar';
  const confirmedMs = new Date(confirmedAt).getTime();
  const limitMs = now.getTime() - STOCK_TTL_HOURS * 60 * 60 * 1000;
  return confirmedMs > limitMs ? status : 'sin_confirmar';
}
