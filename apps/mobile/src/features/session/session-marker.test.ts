import type { AuthStorage } from '../../lib/chunked-storage';
import { createSessionMarker } from './session-marker';

function memoryStorage(): AuthStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: async (key) => data.get(key) ?? null,
    setItem: async (key, value) => {
      data.set(key, value);
    },
    removeItem: async (key) => {
      data.delete(key);
    },
  };
}

describe('createSessionMarker', () => {
  it('guarda, lee y borra', async () => {
    const marker = createSessionMarker(memoryStorage());
    expect(await marker.read()).toBeNull();
    await marker.write({ userId: 'u1', username: 'bodega1' });
    expect(await marker.read()).toEqual({ userId: 'u1', username: 'bodega1' });
    await marker.clear();
    expect(await marker.read()).toBeNull();
  });

  it('un contenido dañado se trata como sin sesión', async () => {
    const storage = memoryStorage();
    storage.data.set('haycerca-owner-session', '{no es json');
    expect(await createSessionMarker(storage).read()).toBeNull();
    storage.data.set('haycerca-owner-session', JSON.stringify({ userId: 1 }));
    expect(await createSessionMarker(storage).read()).toBeNull();
  });
});
