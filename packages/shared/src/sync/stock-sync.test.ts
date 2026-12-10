import { describe, expect, it } from 'vitest';

import {
  MAX_CHANGES_PER_BATCH,
  effectiveStockStatus,
  stockChangeBatchSchema,
  stockChangeSchema,
  syncResponseSchema,
} from './stock-sync';

const OP = '00000000-0000-4000-8000-000000000001';
const PRODUCT = '00000000-0000-4000-8000-000000000002';
const NOW = new Date('2026-12-08T12:00:00.000Z');
const hoursAgo = (hours: number) => new Date(NOW.getTime() - hours * 3_600_000).toISOString();

describe('effectiveStockStatus', () => {
  it('mantiene el estado dentro de las 48 horas', () => {
    expect(effectiveStockStatus('disponible', hoursAgo(47), NOW)).toBe('disponible');
    expect(effectiveStockStatus('agotado', hoursAgo(1), NOW)).toBe('agotado');
  });

  it('vuelve a sin_confirmar pasadas las 48 horas, incluida la hora exacta', () => {
    expect(effectiveStockStatus('disponible', hoursAgo(49), NOW)).toBe('sin_confirmar');
    expect(effectiveStockStatus('disponible', hoursAgo(48), NOW)).toBe('sin_confirmar');
  });

  it('un producto nunca confirmado es sin_confirmar', () => {
    expect(effectiveStockStatus('disponible', null, NOW)).toBe('sin_confirmar');
    expect(effectiveStockStatus('sin_confirmar', hoursAgo(1), NOW)).toBe('sin_confirmar');
  });
});

describe('stockChangeSchema', () => {
  const valid = {
    op_id: OP,
    product_id: PRODUCT,
    status: 'disponible',
    changed_at: '2026-12-08T12:00:00.000Z',
  };

  it('acepta una operación válida', () => {
    expect(stockChangeSchema.safeParse(valid).success).toBe(true);
  });

  it('rechaza estados, identificadores y fechas inválidos', () => {
    expect(stockChangeSchema.safeParse({ ...valid, status: 'hay' }).success).toBe(false);
    expect(stockChangeSchema.safeParse({ ...valid, op_id: 'no-es-uuid' }).success).toBe(false);
    expect(stockChangeSchema.safeParse({ ...valid, changed_at: 'ayer' }).success).toBe(false);
  });

  it('limita el tamaño del lote', () => {
    const batch = Array.from({ length: MAX_CHANGES_PER_BATCH + 1 }, () => valid);
    expect(stockChangeBatchSchema.safeParse(batch).success).toBe(false);
    expect(stockChangeBatchSchema.safeParse(batch.slice(1)).success).toBe(true);
  });
});

describe('syncResponseSchema', () => {
  it('entiende la respuesta del servidor', () => {
    const response = [{ op_id: OP, result: 'conflicto_descartado' }];
    expect(syncResponseSchema.parse(response)).toEqual(response);
  });

  it('rechaza un resultado desconocido', () => {
    expect(syncResponseSchema.safeParse([{ op_id: OP, result: 'otro' }]).success).toBe(false);
  });
});
