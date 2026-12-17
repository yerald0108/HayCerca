import * as Crypto from 'expo-crypto';

import { createSupabaseAuthApi } from './features/session/supabase-auth-api';
import { createSessionMarker } from './features/session/session-marker';
import { createSessionStore } from './features/session/session-store';
import { openOwnerDb } from './features/owner/db/expo-sql-db';
import { createLazyRepository } from './features/owner/lazy-repository';
import { createSupabaseOwnerApi } from './features/owner/owner-api';
import type { OwnerApi } from './features/owner/owner-api';
import { createSqliteOwnerRepository } from './features/owner/owner-repository';
import { createOwnerStore } from './features/owner/owner-store';
import { createNavStore } from './navigation/nav-store';
import { getSupabase, secureStorage } from './lib/supabase';

/**
 * Aquí se conectan las piezas reales (Supabase, SQLite, almacén cifrado).
 * El resto de la app recibe estas tiendas ya armadas.
 */
const ownerApi: OwnerApi = {
  applyChanges: (changes) => createSupabaseOwnerApi(getSupabase()).applyChanges(changes),
  fetchState: () => createSupabaseOwnerApi(getSupabase()).fetchState(),
};

export const sessionStore = createSessionStore({
  auth: createSupabaseAuthApi(getSupabase),
  marker: createSessionMarker(secureStorage),
});

export const ownerStore = createOwnerStore({
  repo: createLazyRepository(async () => createSqliteOwnerRepository(await openOwnerDb())),
  api: ownerApi,
  newId: () => Crypto.randomUUID(),
});

export const navStore = createNavStore();

/** Renueva solo la sesión mientras la app está abierta y deja de hacerlo en segundo plano. */
export const authAutoRefresh = {
  start: () => void getSupabase().auth.startAutoRefresh(),
  stop: () => void getSupabase().auth.stopAutoRefresh(),
};
