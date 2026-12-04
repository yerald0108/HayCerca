import { z } from 'zod';

export const stockStatusSchema = z.enum(['disponible', 'agotado', 'sin_confirmar']);

export type StockStatus = z.infer<typeof stockStatusSchema>;

export const DEFAULT_STOCK_STATUS: StockStatus = 'sin_confirmar';
