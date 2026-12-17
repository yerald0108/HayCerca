/** Lo mínimo que se usa de expo-secure-store; así se puede probar sin el teléfono. */
export type KeyValueStore = {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
};

/** Forma que espera Supabase para guardar la sesión. */
export type AuthStorage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

/** SecureStore recomienda valores de hasta 2048 bytes; la sesión de Supabase puede pasarse. */
export const CHUNK_SIZE = 1800;

const countKey = (key: string) => `${key}.n`;
const partKey = (key: string, index: number) => `${key}.${index}`;

/**
 * Guarda valores largos en varios trozos dentro del almacén cifrado del teléfono.
 * Las claves de SecureStore solo admiten letras, números, ".", "-" y "_".
 */
export function createChunkedStorage(store: KeyValueStore): AuthStorage {
  async function removeItem(key: string): Promise<void> {
    const count = Number(await store.getItemAsync(countKey(key)));
    if (Number.isInteger(count) && count > 0) {
      for (let i = 0; i < count; i += 1) await store.deleteItemAsync(partKey(key, i));
    }
    await store.deleteItemAsync(countKey(key));
  }

  return {
    async getItem(key) {
      const count = Number(await store.getItemAsync(countKey(key)));
      if (!Number.isInteger(count) || count <= 0) return null;
      const parts: string[] = [];
      for (let i = 0; i < count; i += 1) {
        const part = await store.getItemAsync(partKey(key, i));
        if (part === null) return null;
        parts.push(part);
      }
      return parts.join('');
    },
    async setItem(key, value) {
      await removeItem(key);
      const chunks: string[] = [];
      for (let i = 0; i < value.length; i += CHUNK_SIZE)
        chunks.push(value.slice(i, i + CHUNK_SIZE));
      for (const [index, chunk] of chunks.entries()) {
        await store.setItemAsync(partKey(key, index), chunk);
      }
      await store.setItemAsync(countKey(key), String(chunks.length));
    },
    removeItem,
  };
}
