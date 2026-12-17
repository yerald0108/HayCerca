import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fakeSupabase } from '../../lib/test-helpers';

const requireAdmin = vi.fn();

vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('../../lib/auth', () => ({ requireAdmin: () => requireAdmin() }));

const { setBusinessProducts, setVerification, createBusiness } = await import('./actions');

const ID = '11111111-1111-4111-8111-111111111111';
const P1 = '22222222-2222-4222-8222-222222222221';
const P2 = '22222222-2222-4222-8222-222222222222';
const P3 = '22222222-2222-4222-8222-222222222223';
const CAT = '33333333-3333-4333-8333-333333333333';

beforeEach(() => vi.clearAllMocks());

function ready(overrides: Record<string, unknown> = {}) {
  return fakeSupabase({
    businesses: [{ data: { category_id: CAT, latitude: 23, longitude: -82.4 } }, { error: null }],
    business_products: { count: 2 },
    owner_profiles: { count: 1 },
    ...overrides,
  });
}

describe('setVerification', () => {
  it('verifica un negocio completo', async () => {
    const fake = ready();
    requireAdmin.mockResolvedValue({ supabase: fake.client });
    const result = await setVerification({ id: ID, verification: 'verificado' });
    expect(result.ok).toBe(true);
    expect(fake.calls.some((c) => c.table === 'businesses' && c.op === 'update')).toBe(true);
  });

  it('no verifica si no tiene productos ni cuenta de dueño activa', async () => {
    const fake = ready({ business_products: { count: 0 }, owner_profiles: { count: 0 } });
    requireAdmin.mockResolvedValue({ supabase: fake.client });
    const result = await setVerification({ id: ID, verification: 'verificado' });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toContain('asignar al menos un producto');
    expect(result.error).toContain('cuenta de dueño activa');
    expect(fake.calls.some((c) => c.op === 'update')).toBe(false);
  });

  it('suspender no exige requisitos', async () => {
    const fake = fakeSupabase({ businesses: { error: null } });
    requireAdmin.mockResolvedValue({ supabase: fake.client });
    const result = await setVerification({ id: ID, verification: 'suspendido' });
    expect(result.ok).toBe(true);
  });
});

describe('setBusinessProducts', () => {
  it('agrega los nuevos y quita los que ya no están', async () => {
    const fake = fakeSupabase({
      business_products: [
        { data: [{ product_id: P1 }, { product_id: P2 }] },
        { error: null },
        { error: null },
      ],
    });
    requireAdmin.mockResolvedValue({ supabase: fake.client });

    const result = await setBusinessProducts({ businessId: ID, productIds: [P2, P3] });

    expect(result.ok).toBe(true);
    const insert = fake.calls.find((c) => c.op === 'insert');
    expect(insert?.args[0]).toEqual([{ business_id: ID, product_id: P3 }]);
    const removal = fake.calls.find((c) => c.op === 'in');
    expect(removal?.args).toEqual(['product_id', [P1]]);
  });
});

describe('createBusiness', () => {
  it('rechaza coordenadas inválidas', async () => {
    const fake = fakeSupabase();
    requireAdmin.mockResolvedValue({ supabase: fake.client });
    const result = await createBusiness({
      name: 'Cafe',
      categoryId: CAT,
      address: '',
      coordinates: 'x',
      phone: '',
      whatsapp: '',
    });
    expect(result.ok).toBe(false);
    expect(fake.calls).toHaveLength(0);
  });

  it('crea el negocio con las coordenadas separadas', async () => {
    const fake = fakeSupabase({ businesses: { data: { id: ID } } });
    requireAdmin.mockResolvedValue({ supabase: fake.client });
    const result = await createBusiness({
      name: 'Cafe',
      categoryId: CAT,
      address: '',
      coordinates: '23.01, -82.4',
      phone: '',
      whatsapp: '',
    });
    expect(result).toEqual({ ok: true, data: { id: ID } });
    const insert = fake.calls.find((c) => c.op === 'insert');
    expect(insert?.args[0]).toMatchObject({ latitude: 23.01, longitude: -82.4, address: null });
  });
});
