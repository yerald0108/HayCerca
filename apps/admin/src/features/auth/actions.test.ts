import { beforeEach, describe, expect, it, vi } from 'vitest';

const createSessionClient = vi.fn();

vi.mock('next/navigation', () => ({ redirect: vi.fn() }));
vi.mock('../../lib/supabase/server', () => ({ createSessionClient: () => createSessionClient() }));

const { signIn } = await import('./actions');

function client(options: { signInError?: boolean; isAdmin: boolean }) {
  const signOut = vi.fn().mockResolvedValue({});
  const supabase = {
    auth: {
      signInWithPassword: vi
        .fn()
        .mockResolvedValue(
          options.signInError
            ? { data: { user: null }, error: { message: 'x' } }
            : { data: { user: { id: 'u1' } }, error: null },
        ),
      signOut,
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: () => Promise.resolve({ data: options.isAdmin ? { user_id: 'u1' } : null }),
        }),
      }),
    }),
  };
  createSessionClient.mockResolvedValue(supabase);
  return { supabase, signOut };
}

beforeEach(() => vi.clearAllMocks());

describe('signIn', () => {
  it('deja entrar a una administradora', async () => {
    client({ isAdmin: true });
    expect(await signIn({ email: 'a@b.com', password: 'x' })).toMatchObject({ ok: true });
  });

  it('rechaza y cierra la sesión de una cuenta que no es administradora', async () => {
    const { signOut } = client({ isAdmin: false });
    const result = await signIn({ email: 'dueno@b.com', password: 'x' });
    expect(result.ok).toBe(false);
    expect(signOut).toHaveBeenCalled();
  });

  it('rechaza credenciales incorrectas con un mensaje claro', async () => {
    client({ signInError: true, isAdmin: false });
    expect(await signIn({ email: 'a@b.com', password: 'mal' })).toEqual({
      ok: false,
      error: 'Correo o contraseña incorrectos.',
    });
  });

  it('rechaza datos mal formados sin llamar a Supabase', async () => {
    expect((await signIn({ email: 'no-es-correo', password: '' })).ok).toBe(false);
    expect(createSessionClient).not.toHaveBeenCalled();
  });
});
