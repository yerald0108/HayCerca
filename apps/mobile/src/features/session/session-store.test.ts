import {
  type AuthApi,
  SIGN_IN_MESSAGES,
  type SessionMarker,
  type SessionUser,
  createSessionStore,
  signInErrorMessage,
} from './session-store';

function setup(authOverrides: Partial<AuthApi> = {}, stored: SessionUser | null = null) {
  let marker = stored;
  const signInCalls: [string, string][] = [];
  const auth: AuthApi = {
    signIn: async (email, password) => {
      signInCalls.push([email, password]);
      return { userId: 'u1' };
    },
    signOut: async () => undefined,
    ...authOverrides,
  };
  const markerStore: SessionMarker = {
    read: async () => marker,
    write: async (user) => {
      marker = user;
    },
    clear: async () => {
      marker = null;
    },
  };
  const store = createSessionStore({ auth, marker: markerStore });
  return { store, signInCalls, getMarker: () => marker };
}

describe('createSessionStore', () => {
  it('empieza cargando y sin sesión guardada pasa a sin_sesion', async () => {
    const { store } = setup();
    expect(store.getState().status).toBe('cargando');
    await store.getState().restore();
    expect(store.getState()).toMatchObject({ status: 'sin_sesion', user: null });
  });

  it('con sesión guardada abre directo, sin internet', async () => {
    const { store } = setup({}, { userId: 'u1', username: 'bodega1' });
    await store.getState().restore();
    expect(store.getState()).toMatchObject({
      status: 'con_sesion',
      user: { userId: 'u1', username: 'bodega1' },
    });
  });

  it('entra con el usuario convertido en el correo interno', async () => {
    const { store, signInCalls, getMarker } = setup();
    const result = await store.getState().signIn('  Bodega1 ', 'clave-secreta');
    expect(result).toEqual({ ok: true });
    expect(signInCalls).toEqual([['bodega1@duenos.haycerca.app', 'clave-secreta']]);
    expect(store.getState().status).toBe('con_sesion');
    expect(getMarker()).toEqual({ userId: 'u1', username: 'bodega1' });
  });

  it('un usuario con formato inválido ni llega al servidor', async () => {
    const { store, signInCalls } = setup();
    const result = await store.getState().signIn('a b', 'x');
    expect(result).toEqual({ ok: false, message: SIGN_IN_MESSAGES.wrongCredentials });
    expect(signInCalls).toEqual([]);
  });

  it('credenciales incorrectas dan un mensaje claro y no abren sesión', async () => {
    const { store, getMarker } = setup({
      signIn: async () => {
        throw { code: 'invalid_credentials', message: 'Invalid login credentials' };
      },
    });
    const result = await store.getState().signIn('bodega1', 'mala');
    expect(result).toEqual({ ok: false, message: SIGN_IN_MESSAGES.wrongCredentials });
    expect(store.getState().status).toBe('cargando');
    expect(getMarker()).toBeNull();
  });

  it('sin conexión explica que el primer ingreso necesita internet', async () => {
    const { store } = setup({
      signIn: async () => {
        throw { name: 'AuthRetryableFetchError', message: 'Network request failed' };
      },
    });
    const result = await store.getState().signIn('bodega1', 'x');
    expect(result).toEqual({ ok: false, message: SIGN_IN_MESSAGES.offline });
  });

  it('cerrar sesión funciona aunque el servidor no responda', async () => {
    const { store, getMarker } = setup(
      {
        signOut: async () => undefined,
      },
      { userId: 'u1', username: 'bodega1' },
    );
    await store.getState().restore();
    await store.getState().signOut();
    expect(store.getState()).toMatchObject({ status: 'sin_sesion', user: null });
    expect(getMarker()).toBeNull();
  });

  it('expire vuelve a pedir la contraseña y deja un aviso', async () => {
    const { store } = setup({}, { userId: 'u1', username: 'bodega1' });
    await store.getState().restore();
    await store.getState().expire('Tu sesión venció.');
    expect(store.getState()).toMatchObject({
      status: 'sin_sesion',
      notice: 'Tu sesión venció.',
    });
    store.getState().clearNotice();
    expect(store.getState().notice).toBeNull();
  });
});

describe('signInErrorMessage', () => {
  it('cae en un mensaje general con errores desconocidos', () => {
    expect(signInErrorMessage(new Error('boom'))).toBe(SIGN_IN_MESSAGES.generic);
    expect(signInErrorMessage(undefined)).toBe(SIGN_IN_MESSAGES.generic);
  });
});
