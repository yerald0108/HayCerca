import { CHUNK_SIZE, type KeyValueStore, createChunkedStorage } from './chunked-storage';

function memoryStore() {
  const data = new Map<string, string>();
  const store: KeyValueStore = {
    getItemAsync: async (key) => data.get(key) ?? null,
    setItemAsync: async (key, value) => {
      expect(value.length).toBeLessThanOrEqual(CHUNK_SIZE);
      expect(key).toMatch(/^[A-Za-z0-9._-]+$/);
      data.set(key, value);
    },
    deleteItemAsync: async (key) => {
      data.delete(key);
    },
  };
  return { store, data };
}

describe('createChunkedStorage', () => {
  it('guarda y recupera un valor corto', async () => {
    const { store } = memoryStore();
    const storage = createChunkedStorage(store);
    await storage.setItem('sb-token', 'hola');
    expect(await storage.getItem('sb-token')).toBe('hola');
  });

  it('parte un valor largo en trozos y lo recompone igual', async () => {
    const { store, data } = memoryStore();
    const storage = createChunkedStorage(store);
    const value = 'x'.repeat(CHUNK_SIZE * 2 + 10);
    await storage.setItem('sb-token', value);
    expect(data.get('sb-token.n')).toBe('3');
    expect(await storage.getItem('sb-token')).toBe(value);
  });

  it('al sobrescribir con un valor más corto no deja trozos viejos', async () => {
    const { store, data } = memoryStore();
    const storage = createChunkedStorage(store);
    await storage.setItem('k', 'y'.repeat(CHUNK_SIZE * 3));
    await storage.setItem('k', 'corto');
    expect([...data.keys()].sort()).toEqual(['k.0', 'k.n']);
    expect(await storage.getItem('k')).toBe('corto');
  });

  it('removeItem borra todo y getItem devuelve null', async () => {
    const { store, data } = memoryStore();
    const storage = createChunkedStorage(store);
    await storage.setItem('k', 'z'.repeat(CHUNK_SIZE + 1));
    await storage.removeItem('k');
    expect(data.size).toBe(0);
    expect(await storage.getItem('k')).toBeNull();
  });

  it('si falta un trozo devuelve null en vez de un valor corrupto', async () => {
    const { store, data } = memoryStore();
    const storage = createChunkedStorage(store);
    await storage.setItem('k', 'w'.repeat(CHUNK_SIZE + 1));
    data.delete('k.1');
    expect(await storage.getItem('k')).toBeNull();
  });
});
