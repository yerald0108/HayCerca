import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fakeSupabase } from '../../lib/test-helpers';

const requireAdmin = vi.fn();
const createServiceClient = vi.fn();

vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('../../lib/auth', () => ({ requireAdmin: () => requireAdmin() }));
vi.mock('../../lib/supabase/service', () => ({ createServiceClient: () => createServiceClient() }));

const { createOwner, resetOwnerPassword } = await import('./actions');

const BUSINESS = '11111111-1111-4111-8111-111111111111';
const USER = '22222222-2222-4222-8222-222222222222';

function adminApi(overrides: Record<string, unknown> = {}) {
  return {
    createUser: vi.fn().mockResolvedValue({ data: { user: { id: USER } }, error: null }),
    deleteUser: vi.fn().mockResolvedValue({ error: null }),
    updateUserById: vi
      .fn()
      .mockResolvedValue({ data: { user: { email: 'cafe@duenos.haycerca.app' } }, error: null }),
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('createOwner', () => {
  it('crea la cuenta y el perfil y devuelve la contraseña una vez', async () => {
    const fake = fakeSupabase({ owner_profiles: { error: null } });
    const admin = adminApi();
    requireAdmin.mockResolvedValue({ supabase: fake.client });
    createServiceClient.mockReturnValue({ auth: { admin } });

    const result = await createOwner({
      businessId: BUSINESS,
      username: 'CafeLaEsquina',
      role: 'dueno',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.username).toBe('cafelaesquina');
    expect(result.data.password).toHaveLength(12);
    expect(admin.createUser).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'cafelaesquina@duenos.haycerca.app',
        email_confirm: true,
        password: result.data.password,
      }),
    );
    expect(fake.calls.some((c) => c.table === 'owner_profiles' && c.op === 'insert')).toBe(true);
    expect(admin.deleteUser).not.toHaveBeenCalled();
  });

  it('borra la cuenta recién creada si falla el perfil', async () => {
    const fake = fakeSupabase({ owner_profiles: { error: { code: '23503', message: 'fk' } } });
    const admin = adminApi();
    requireAdmin.mockResolvedValue({ supabase: fake.client });
    createServiceClient.mockReturnValue({ auth: { admin } });

    const result = await createOwner({ businessId: BUSINESS, username: 'cafe', role: 'dueno' });

    expect(result.ok).toBe(false);
    expect(admin.deleteUser).toHaveBeenCalledWith(USER);
  });

  it('avisa si el usuario ya existe y no crea perfil', async () => {
    const fake = fakeSupabase();
    const admin = adminApi({
      createUser: vi
        .fn()
        .mockResolvedValue({ data: { user: null }, error: { code: 'email_exists', status: 422 } }),
    });
    requireAdmin.mockResolvedValue({ supabase: fake.client });
    createServiceClient.mockReturnValue({ auth: { admin } });

    const result = await createOwner({ businessId: BUSINESS, username: 'cafe', role: 'dueno' });

    expect(result).toEqual({ ok: false, error: 'Ese nombre de usuario ya existe. Elige otro.' });
    expect(fake.calls).toHaveLength(0);
  });

  it('rechaza un usuario inválido sin tocar Auth', async () => {
    requireAdmin.mockResolvedValue({ supabase: fakeSupabase().client });
    const result = await createOwner({ businessId: BUSINESS, username: 'a b', role: 'dueno' });
    expect(result.ok).toBe(false);
    expect(createServiceClient).not.toHaveBeenCalled();
  });
});

describe('resetOwnerPassword', () => {
  it('no cambia la contraseña de una cuenta que no es de dueño', async () => {
    const fake = fakeSupabase({ owner_profiles: { data: null } });
    const admin = adminApi();
    requireAdmin.mockResolvedValue({ supabase: fake.client });
    createServiceClient.mockReturnValue({ auth: { admin } });

    const result = await resetOwnerPassword({ userId: USER });

    expect(result).toEqual({ ok: false, error: 'Esa cuenta no es de un dueño.' });
    expect(admin.updateUserById).not.toHaveBeenCalled();
  });

  it('genera una contraseña nueva para un dueño', async () => {
    const fake = fakeSupabase({ owner_profiles: { data: { user_id: USER } } });
    const admin = adminApi();
    requireAdmin.mockResolvedValue({ supabase: fake.client });
    createServiceClient.mockReturnValue({ auth: { admin } });

    const result = await resetOwnerPassword({ userId: USER });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.username).toBe('cafe');
    expect(admin.updateUserById).toHaveBeenCalledWith(USER, { password: result.data.password });
  });
});
