import { describe, expect, it, vi } from 'vitest';

import { stockStatusSchema } from '../stock/stock-status';
import { applyStockChanges } from './apply-stock-changes';
import { type HayCercaClient, createHayCercaClient } from './client';
import { Constants } from './database.types';

const OP = '00000000-0000-4000-8000-000000000001';
const PRODUCT = '00000000-0000-4000-8000-000000000002';
const change = {
  op_id: OP,
  product_id: PRODUCT,
  status: 'disponible',
  changed_at: '2026-12-08T12:00:00.000Z',
} as const;

function fakeClient(response: { data: unknown; error: unknown }) {
  const rpc = vi.fn().mockResolvedValue(response);
  return { client: { rpc } as unknown as HayCercaClient, rpc };
}

describe('tipos de la base de datos', () => {
  it('los estados de stock coinciden con el esquema de la app', () => {
    expect([...Constants.public.Enums.stock_status]).toEqual(stockStatusSchema.options);
  });
});

describe('createHayCercaClient', () => {
  it('crea el cliente con una configuración válida', () => {
    const client = createHayCercaClient({
      url: 'https://abc.supabase.co',
      publishableKey: 'sb_publishable_AAAAAAAAAAAAAAAAAAAAAA_BBBBBBBBBBBBBBB',
    });
    expect(typeof client.from).toBe('function');
  });

  it('falla con un mensaje claro si falta la configuración', () => {
    expect(() => createHayCercaClient({ url: '', publishableKey: '' })).toThrow();
  });
});

describe('applyStockChanges', () => {
  it('envía las operaciones validadas y devuelve el resultado', async () => {
    const { client, rpc } = fakeClient({ data: [{ op_id: OP, result: 'aplicado' }], error: null });
    const result = await applyStockChanges(client, [change]);
    expect(rpc).toHaveBeenCalledWith('apply_stock_changes', { p_changes: [change] });
    expect(result).toEqual([{ op_id: OP, result: 'aplicado' }]);
  });

  it('propaga el error del servidor', async () => {
    const error = new Error('cuenta_inactiva');
    const { client } = fakeClient({ data: null, error });
    await expect(applyStockChanges(client, [change])).rejects.toBe(error);
  });

  it('no llama al servidor con operaciones inválidas', async () => {
    const { client, rpc } = fakeClient({ data: [], error: null });
    await expect(applyStockChanges(client, [{ ...change, op_id: 'x' }])).rejects.toThrow();
    expect(rpc).not.toHaveBeenCalled();
  });

  it('rechaza una respuesta con formato inesperado', async () => {
    const { client } = fakeClient({ data: [{ op_id: OP, result: 'raro' }], error: null });
    await expect(applyStockChanges(client, [change])).rejects.toThrow();
  });
});
