import type { HayCercaClient } from '@haycerca/shared/supabase';
import { createHayCercaClient } from '@haycerca/shared/supabase';
import * as SecureStore from 'expo-secure-store';

import { getSupabaseConfig } from '../config/env';
import { createChunkedStorage } from './chunked-storage';
import { createFetchWithTimeout } from './fetch-with-timeout';

/** Almacén cifrado del teléfono; guarda la sesión del dueño. */
export const secureStorage = createChunkedStorage({
  getItemAsync: (key) => SecureStore.getItemAsync(key),
  setItemAsync: (key, value) => SecureStore.setItemAsync(key, value),
  deleteItemAsync: (key) => SecureStore.deleteItemAsync(key),
});

let client: HayCercaClient | null = null;

/** Cliente de Supabase con la clave publicable. Se crea la primera vez que se usa. */
export function getSupabase(): HayCercaClient {
  client ??= createHayCercaClient(getSupabaseConfig(), {
    auth: {
      storage: secureStorage,
      storageKey: 'haycerca-auth',
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
    global: { fetch: createFetchWithTimeout((input, init) => fetch(input, init)) },
  });
  return client;
}
